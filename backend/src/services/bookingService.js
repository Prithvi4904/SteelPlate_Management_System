import { Op, Sequelize } from "sequelize";
import { Order, Review, User } from "../models/index.js";
import { getBookingStatus } from "./bookingRules.js";
import { addDays, formatDate, getDayName, parseDate, rangeOfWorkingDates } from "../utils/dateUtils.js";
import { AppError } from "../utils/AppError.js";
import { getSystemSettings } from "./settingsService.js";
import { COMPANY_CONTRIBUTION_RATES } from "../config/constants.js";

function getBillingMonth(date) {
  return date.slice(0, 7);
}

function buildVerificationQrText(tokenNumber) {
  return `canteen://serve?token=${tokenNumber}`;
}

function buildPaymentQrText(order) {
  return `upi://pay?pa=canteen.pay@tatasteel&pn=Tata%20Steel%20Canteen&am=${order.payableAmount}&cu=INR&tn=${encodeURIComponent(`Meal payment ${order.tokenNumber}`)}`;
}

function getPaymentFields(user, tokenNumber, payableAmount) {
  if (payableAmount === 0) {
    return {
      paymentStatus: "paid",
      paymentMethod: "company_subsidy",
      paidAmount:    0,
      pendingAmount: 0,
      paidAt:        new Date().toISOString()
    };
  }
  return { 
    paymentStatus: "pending",
    paidAmount: 0,
    pendingAmount: payableAmount
  };
}

function getMenuForDate(weeklyMenu, date, mealType) {
  const dayName = getDayName(parseDate(date));
  const dayMenu = weeklyMenu[dayName];
  return dayMenu?.[mealType] ?? [];
}

async function createOrder({ date, mealType, quantity, user, source = "self", guestDetails = null, isSpecial = false, reason = "", requesterName = "" }) {
  const settings    = await getSystemSettings();
  const mealLabel   = settings.mealConfig[mealType]?.label || "Special Meal";
  let statusCheck   = { allowed: true, mealLabel, dayName: "Special Override" };
  
  if (!isSpecial) {
    statusCheck = await getBookingStatus({ mealType, date, quantity, isBulk: quantity > 10 || source === "bulk" });
    if (!statusCheck.allowed) {
      throw new AppError(statusCheck.reason, 400);
    }
  }
  const rolePricing = settings.rolePricing;
  const weeklyMenu  = settings.weeklyMenu;
  
  const userCategory = user.role === "visitor" ? "visitor" : (user.employeeCategory || "Vendor Employee");
  const pricingData = rolePricing?.[userCategory] || rolePricing?.["Vendor Employee"];

  const price       = pricingData?.[mealType] || settings.mealConfig[mealType].price;
  let contributionRate = pricingData?.subsidy || 0;

  if (isSpecial || source === "bulk") {
    contributionRate = 1.0; // 100% Company Borne
  }

  const tokenNumber = `TOK-${Date.now().toString().slice(-7)}${Math.floor(Math.random() * 90 + 10)}`;
  const totalAmount = price * quantity;

  const originalPrice = totalAmount;
  const companyContribution = Number((originalPrice * contributionRate).toFixed(2));
  const payableAmount       = Number((originalPrice - companyContribution).toFixed(2));
  const paymentFields       = getPaymentFields(user, tokenNumber, payableAmount);

  const order = await Order.create({
    tokenNumber,
    date,
    mealType,
    mealLabel:            statusCheck.mealLabel,
    dayName:              statusCheck.dayName,
    userRole:             user.role,
    requesterId:          user.employeeId || user.visitorId || user.username || "HR-SYSTEM",
    requesterName:        requesterName || user.name,
    requesterCategory:    user.employeeCategory || user.role,
    requesterDesignation: user.designation || "",
    department:           user.department,
    quantity,
    originalPrice,
    companyContribution,
    payableAmount,
    price,
    totalAmount,
    status:               "confirmed",
    source,
    billingMonth:         getBillingMonth(date),
    verificationQrText:   buildVerificationQrText(tokenNumber),
    ...paymentFields,
    guestDetails,
    reason,
    menuItems:            getMenuForDate(weeklyMenu, date, mealType),
    UserId:               user.id || null
  });

  return order.get({ plain: true });
}

export async function syncOrderStatuses() {
  const settings = await getSystemSettings();
  const mealConfig = settings.mealConfig;
  const now = new Date();
  const todayKey = formatDate(now);
  const currentHour = now.getHours();
  const currentMinute = now.getMinutes();

  // 1. Mark orders from past dates as 'not_taken'
  await Order.update(
    { status: "not_taken" },
    {
      where: {
        status: "confirmed",
        date: { [Op.lt]: todayKey }
      }
    }
  );

  // 2. Mark today's expired orders as 'not_taken'
  for (const [mealType, config] of Object.entries(mealConfig)) {
    // If we are past the endHour
    if (currentHour > config.endHour || (currentHour === config.endHour && currentMinute > 0)) {
      await Order.update(
        { status: "not_taken" },
        {
          where: {
            status: "confirmed",
            date: todayKey,
            mealType: mealType
          }
        }
      );
    }
  }
}

export async function getDashboardData() {
  await syncOrderStatuses();
  const today    = new Date();
  const todayKey = formatDate(today);
  const nextMonth = addDays(today, 30);
  const settings = await getSystemSettings();

  const orders  = await Order.findAll({ order: [["createdAt", "DESC"]], raw: true });
  const reviews = await Review.findAll({ 
    include: [{ model: Order, as: "order", attributes: ["mealLabel", "date", "mealType"] }],
    order: [["createdAt", "DESC"]] 
  });

  // Create a user-friendly timings object from mealConfig
  const timings = {};
  Object.entries(settings.mealConfig).forEach(([key, config]) => {
    const start = String(config.startHour).padStart(2, '0') + ":00";
    const end = String(config.endHour).padStart(2, '0') + ":00";
    timings[key] = { start, end };
  });

  return {
    today: todayKey,
    mealConfig:   settings.mealConfig,
    rolePricing:  settings.rolePricing,
    weeklyMenu:   settings.weeklyMenu,
    timings,
    workingDates: rangeOfWorkingDates(today, nextMonth),
    orders,
    reviews
  };
}

export async function placeOrder(params) {
  return createOrder(params);
}

export async function placeMonthlyOrders({ user, mealType, startDate, endDate }) {
  if (parseDate(endDate) < parseDate(startDate)) {
    throw new AppError("End date cannot be earlier than start date.", 422);
  }

  const dates = rangeOfWorkingDates(parseDate(startDate), parseDate(endDate));

  if (!dates.length) {
    throw new AppError("No working days found in the selected range.", 422);
  }

  // Check each date to see if the deadline has passed, and only process valid ones
  const validDates = [];
  for (const date of dates) {
    const statusCheck = await getBookingStatus({ mealType, date, quantity: 1, isBulk: false });
    if (statusCheck.allowed) {
      validDates.push(date);
    }
  }

  if (!validDates.length) {
    throw new AppError("All selected dates are past the ordering deadline.", 422);
  }

  return Promise.all(validDates.map((date) => createOrder({ date, mealType, quantity: 1, user, source: "monthly" })));
}

export async function placeBulkOrder({ user, date, mealType, quantity, note }) {
  return createOrder({
    date, mealType, quantity, user,
    source:       "bulk",
    isSpecial:    false, // Must follow the 4-hour deadline rule
    reason:       `${note} | Approved by: ${user.name}`,
    requesterName: user.name, // Show HR name in the 'Name' column of reports
    guestDetails: { note, isGuestHospitality: true }
  });
}

export async function getOrdersByRequester(requesterId) {
  await syncOrderStatuses();
  return Order.findAll({
    where: { requesterId },
    order: [["date", "DESC"], ["createdAt", "DESC"]],
    raw:   true
  });
}
export async function getStaffView() {
  await syncOrderStatuses();
  const todayKey = formatDate(new Date());
  const allOrders = await Order.findAll({
    where: {
      status: { [Op.ne]: "cancelled" },
      date: { [Op.gte]: todayKey }
    },
    order: [["date", "ASC"], ["mealType", "ASC"], ["createdAt", "ASC"]],
    raw: true
  });
  const todayOrders = allOrders.filter((o) => o.date === todayKey);
  const futureOrders = allOrders.filter((o) => o.date > todayKey);

  return {
    activeOrders: todayOrders,
    todayOrders,
    futureOrders,
    summary: {
      todayMealCount: todayOrders.reduce((sum, o) => sum + o.quantity, 0),
      // Meal Type Breakdown
      breakfastCount: todayOrders.filter(o => o.mealType === 'breakfast').reduce((sum, o) => sum + o.quantity, 0),
      lunchCount:     todayOrders.filter(o => o.mealType === 'lunch').reduce((sum, o) => sum + o.quantity, 0),
      snacksCount:    todayOrders.filter(o => o.mealType === 'snacks').reduce((sum, o) => sum + o.quantity, 0),
      // Status Breakdown
      confirmedCount: todayOrders.filter(o => o.status === 'confirmed').length,
      servedCount:    todayOrders.filter(o => o.status === 'served').length,
      cancelledCount: todayOrders.filter(o => o.status === 'cancelled').length,
      pendingVerification: todayOrders.filter(o => o.status === 'confirmed').reduce((sum, o) => sum + o.quantity, 0),
      notTakenCount:       todayOrders.filter(o => o.status === 'not_taken').reduce((sum, o) => sum + o.quantity, 0),
      // Category & Meal Breakdown
      officer: {
        total: todayOrders.filter(o => o.requesterCategory === 'Officer').reduce((sum, o) => sum + o.quantity, 0),
        bf: todayOrders.filter(o => o.requesterCategory === 'Officer' && o.mealType === 'breakfast').reduce((sum, o) => sum + o.quantity, 0),
        ln: todayOrders.filter(o => o.requesterCategory === 'Officer' && o.mealType === 'lunch').reduce((sum, o) => sum + o.quantity, 0),
        sn: todayOrders.filter(o => o.requesterCategory === 'Officer' && o.mealType === 'snacks').reduce((sum, o) => sum + o.quantity, 0)
      },
      nonOfficer: {
        total: todayOrders.filter(o => o.requesterCategory === 'Non-Officer').reduce((sum, o) => sum + o.quantity, 0),
        bf: todayOrders.filter(o => o.requesterCategory === 'Non-Officer' && o.mealType === 'breakfast').reduce((sum, o) => sum + o.quantity, 0),
        ln: todayOrders.filter(o => o.requesterCategory === 'Non-Officer' && o.mealType === 'lunch').reduce((sum, o) => sum + o.quantity, 0),
        sn: todayOrders.filter(o => o.requesterCategory === 'Non-Officer' && o.mealType === 'snacks').reduce((sum, o) => sum + o.quantity, 0)
      },
      vendor: {
        total: todayOrders.filter(o => o.requesterCategory === 'Vendor Employee').reduce((sum, o) => sum + o.quantity, 0),
        bf: todayOrders.filter(o => o.requesterCategory === 'Vendor Employee' && o.mealType === 'breakfast').reduce((sum, o) => sum + o.quantity, 0),
        ln: todayOrders.filter(o => o.requesterCategory === 'Vendor Employee' && o.mealType === 'lunch').reduce((sum, o) => sum + o.quantity, 0),
        sn: todayOrders.filter(o => o.requesterCategory === 'Vendor Employee' && o.mealType === 'snacks').reduce((sum, o) => sum + o.quantity, 0)
      },
      visitor: {
        total: todayOrders.filter(o => o.userRole === 'visitor').reduce((sum, o) => sum + o.quantity, 0),
        bf: todayOrders.filter(o => o.userRole === 'visitor' && o.mealType === 'breakfast').reduce((sum, o) => sum + o.quantity, 0),
        ln: todayOrders.filter(o => o.userRole === 'visitor' && o.mealType === 'lunch').reduce((sum, o) => sum + o.quantity, 0),
        sn: todayOrders.filter(o => o.userRole === 'visitor' && o.mealType === 'snacks').reduce((sum, o) => sum + o.quantity, 0)
      },
      special: {
        total: todayOrders.filter(o => o.source === 'HR_SPECIAL').reduce((sum, o) => sum + o.quantity, 0),
        bf: todayOrders.filter(o => o.source === 'HR_SPECIAL' && o.mealType === 'breakfast').reduce((sum, o) => sum + o.quantity, 0),
        ln: todayOrders.filter(o => o.source === 'HR_SPECIAL' && o.mealType === 'lunch').reduce((sum, o) => sum + o.quantity, 0),
        sn: todayOrders.filter(o => o.source === 'HR_SPECIAL' && o.mealType === 'snacks').reduce((sum, o) => sum + o.quantity, 0)
      },
      futureOrderCount: futureOrders.length
    }
  };
}

export async function verifyToken(tokenNumber) {
  // NOT raw:true here — we need to call .save()
  const order = await Order.findOne({ where: { tokenNumber } });

  if (!order) throw new AppError("Token not found.", 404);
  
  // Date and Time Window Validation
  const today = new Date().toISOString().split("T")[0];
  const currentHour = new Date().getHours();
  const { getMealConfigFromSettings } = await import("./settingsService.js");
  const mealConfig = await getMealConfigFromSettings();
  const config = mealConfig[order.mealType];

  if (order.date !== today) {
    throw new AppError(`This token is for ${order.date}. It can only be served on its scheduled date.`, 400);
  }

  if (config) {
    if (currentHour < config.startHour || currentHour >= config.endHour) {
      throw new AppError(`Service window closed. ${order.mealLabel} can only be served between ${config.startHour}:00 and ${config.endHour}:00.`, 400);
    }
  }

  if (order.status === "served") {
    const time = order.servedAt ? new Date(order.servedAt).toLocaleTimeString() : "previously";
    throw new AppError(`This token has already been served (at ${time}).`, 409);
  }

  if (order.status === "cancelled") {
    throw new AppError("This order was cancelled and cannot be served.", 400);
  }

  if (order.status === "not_taken") {
    throw new AppError("This token has expired (marked as Not Taken) and can no longer be used.", 400);
  }

  if (order.status !== "confirmed") {
    throw new AppError(`Invalid order status: ${order.status}. Only confirmed orders can be served.`, 400);
  }

  order.status   = "served";
  order.servedAt = new Date().toISOString();

  await order.save();
  return order.get({ plain: true });
}

export async function addReview({ tokenNumber, rating, comment, user }) {
  const requesterId = user.employeeId || user.visitorId || user.username;
  
  const todayKey = formatDate(new Date());
  const order = await Order.findOne({ 
    where: { 
      tokenNumber,
      requesterId
    } 
  });

  if (!order) {
    throw new AppError("Invalid Token. You can only review your own existing orders with a valid token number.", 404);
  }

  if (order.date !== todayKey) {
    throw new AppError("Feedback can only be submitted for today's meals. Past or future orders cannot be reviewed.", 400);
  }

  if (order.status !== "served") {
    throw new AppError("Feedback can only be submitted after the meal has been served. Please enjoy your meal first!", 400);
  }

  const review = await Review.create({ 
    orderId:   tokenNumber, // Using tokenNumber as reference
    rating, 
    comment, 
    createdBy: requesterId,
    LinkedOrderId: order.id,
    UserId:   user.id
  });
  return review.get({ plain: true });
}

export async function getReviews() {
  return Review.findAll({
    include: [
      {
        model: User,
        as: "reviewer",
        attributes: ["name", "employeeId"]
      },
      {
        model: Order,
        as: "order",
        attributes: ["mealLabel", "date", "mealType"]
      }
    ],
    order: [["createdAt", "DESC"]]
  });
}

export async function respondToReview({ reviewId, response }) {
  const review = await Review.findByPk(reviewId);
  if (!review) throw new AppError("Review not found.", 404);
  
  review.hrResponse = response;
  review.hrRespondedAt = new Date().toISOString();
  await review.save();
  return review.get({ plain: true });
}
export async function getSpecialOrders() {
  return await Order.findAll({
    where: { source: "HR_SPECIAL" },
    order: [["date", "DESC"], ["createdAt", "DESC"]]
  });
}

export async function updateOrderQuantity({ orderId, quantity }) {
  const order = await Order.findByPk(orderId);
  if (!order) throw new AppError("Order not found.", 404);
  
  const qty = parseInt(quantity);
  if (isNaN(qty) || qty < 1) throw new AppError("Invalid quantity.", 400);

  // 48-hour audit lock for HR/Admin edits
  const now = new Date();
  const oDate = new Date(order.date);
  const diffHours = (now - oDate) / (1000 * 60 * 60);
  if (diffHours > 48) {
    throw new AppError("Audit Lock: This order is older than 48 hours and can no longer be modified for financial integrity.", 403);
  }

  // Recalculate prices based on per-unit rates stored in the order
  const unitPrice = parseFloat(order.price || 0);
  const contributionRate = parseFloat(order.companyContribution || 0) / parseFloat(order.originalPrice || 1);
  
  order.quantity = qty;
  order.originalPrice = Number((unitPrice * qty).toFixed(2));
  order.companyContribution = Number((order.originalPrice * (contributionRate || 0)).toFixed(2));
  order.payableAmount = Number((order.originalPrice - order.companyContribution).toFixed(2));
  
  // If visitor, also update pending amount
  if (order.userRole === "visitor" && order.paymentStatus !== "paid") {
    order.pendingAmount = order.payableAmount;
  }

  await order.save();
  return order.get({ plain: true });
}

export async function cancelOrder({ tokenNumber, user }) {
  const order = await Order.findOne({ where: { tokenNumber } });

  if (!order) {
    throw new AppError("Order not found.", 404);
  }

  // Security check: Only the owner (or HR) can cancel
  if (order.requesterId !== (user.employeeId || user.visitorId || user.username) && user.role !== "hr") {
    throw new AppError("You are not authorized to cancel this order.", 403);
  }

  if (order.status === "cancelled") {
    throw new AppError("This order is already cancelled.", 400);
  }

  if (order.status === "served") {
    throw new AppError("Cannot cancel an order that has already been served.", 400);
  }

  const todayKey = formatDate(new Date());
  const isSpecial = order.source === "HR_SPECIAL";
  const isHR = user.role === "hr";

  // 48-hour audit lock for HR cancellations
  if (isHR) {
    const now = new Date();
    const oDate = new Date(order.date);
    const diffHours = (now - oDate) / (1000 * 60 * 60);
    if (diffHours > 48) {
      throw new AppError("Audit Lock: HR cannot cancel orders older than 48 hours.", 403);
    }
  }

  if (!isSpecial && !isHR) {
    if (order.date < todayKey) {
      throw new AppError("Cancellation period has ended. You cannot cancel an order from a past date.", 400);
    }

    // Deadline check: 1.5 hours (90 mins) before meal start
    const settings = await getSystemSettings();
    const mealInfo = settings.mealConfig[order.mealType];
    const mealStartTime = parseDate(order.date);
    mealStartTime.setHours(mealInfo.startHour, 0, 0, 0);

    const now = new Date();
    const cutoffTime = new Date(mealStartTime.getTime() - 90 * 60 * 1000); // 90 mins before

    if (now > cutoffTime) {
      throw new AppError(`Cancellation deadline passed. You can only cancel up to 1.5 hours before ${order.mealLabel}.`, 400);
    }
  }

  order.status = "cancelled";
  await order.save();

  return order.get({ plain: true });
}

export async function getPendingPaymentsSummary(month) {
  const pendingOrders = await Order.findAll({
    where: {
      billingMonth: month,
      paymentStatus: { [Op.in]: ["pending", "pending_excel"] },
      status: { [Op.ne]: "cancelled" }
    },
    raw: true
  });

  const settledCount = await Order.count({
    where: {
      billingMonth: month,
      paymentStatus: "paid",
      payableAmount: { [Op.gt]: 0 },
      status: { [Op.ne]: "cancelled" }
    }
  });

  const summary = {};
  pendingOrders.forEach(o => {
    const key = o.requesterId;
    if (!summary[key]) {
      summary[key] = {
        requesterId: key,
        name: o.requesterName,
        category: o.requesterCategory,
        designation: o.requesterDesignation,
        department: o.department,
        totalPending: 0,
        orderCount: 0
      };
    }
    summary[key].totalPending += parseFloat(o.payableAmount || 0);
    summary[key].orderCount += 1;
  });

  const resultData = Object.values(summary).sort((a, b) => b.totalPending - a.totalPending);
  return {
    pending: resultData,
    hasSettled: settledCount > 0,
    settledCount
  };
}

export async function bulkSettlePayments({ month, requesterIds }) {
  if (!requesterIds || !requesterIds.length) {
    throw new AppError("No employees selected for settlement.", 400);
  }

  const now = new Date().toISOString();
  
  const [affectedCount] = await Order.update(
    { 
      paymentStatus: "paid",
      paidAmount:    Sequelize.col('payableAmount'),
      pendingAmount: 0,
      paidAt:        now,
      paymentMethod: "salary_deduction_bulk"
    },
    {
      where: {
        billingMonth: month,
        paymentStatus: { [Op.in]: ["pending", "pending_excel"] },
        status: { [Op.ne]: "cancelled" },
        requesterId: { [Op.in]: requesterIds }
      }
    }
  );

  return { message: `Successfully settled payments for ${affectedCount} orders across ${requesterIds.length} employees.` };
}

