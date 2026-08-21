import { Op } from "sequelize";
import { Order } from "../models/index.js";
import { AppError } from "../utils/AppError.js";

function uniqueMonths(months) {
  return [...new Set((months || []).filter(Boolean))].sort();
}

function buildMonthlyPaymentQrText(requesterId, amount, month) {
  return `upi://pay?pa=canteen.pay@tatasteel&pn=Tata%20Steel%20Canteen&am=${amount}&cu=INR&tn=${encodeURIComponent(`Employee dues ${requesterId} ${month}`)}`;
}

export async function getPendingEmployeePayments(requesterId) {
  const pendingOrders = await Order.findAll({
    where: {
      requesterId,
      userRole:      { [Op.in]: ["employee", "hr"] },
      paymentStatus: { [Op.in]: ["pending", "pending_excel"] }
    },
    order: [["date", "DESC"], ["createdAt", "DESC"]],
    raw:   true
  });

  const byMonth = pendingOrders.reduce((acc, order) => {
    const monthKey = order.billingMonth || order.date.slice(0, 7);
    if (!acc[monthKey]) {
      acc[monthKey] = { month: monthKey, amount: 0, orders: 0 };
    }
    acc[monthKey].amount = (acc[monthKey].amount || 0) + parseFloat(order.payableAmount || 0);
    acc[monthKey].orders += order.quantity;
    return acc;
  }, {});

  const months = Object.values(byMonth)
    .sort((a, b) => b.month.localeCompare(a.month))
    .map((item) => ({
      ...item,
      qrText: buildMonthlyPaymentQrText(requesterId, item.amount, item.month)
    }));

  return {
    totalDue: pendingOrders.reduce((sum, o) => (sum || 0) + parseFloat(o.payableAmount || 0), 0),
    months
  };
}

export async function settleEmployeePayments({ requesterId, months, actorId }) {
  const selectedMonths = uniqueMonths(months);

  if (!selectedMonths.length) {
    throw new AppError("Select at least one month to mark as paid.", 422);
  }

  // Fetch matching orders (NOT raw — we need to mutate and save)
  const orders = await Order.findAll({
    where: {
      requesterId,
      userRole:      { [Op.in]: ["employee", "hr"] },
      paymentStatus: { [Op.in]: ["pending", "pending_excel"] },
      billingMonth:  { [Op.in]: selectedMonths }
    }
  });

  if (!orders.length) {
    throw new AppError("No pending dues found for the selected months.", 404);
  }

  const paidAt           = new Date().toISOString();
  const paymentReference = `EMP-${Date.now().toString().slice(-8)}`;

  orders.forEach((order) => {
    order.paymentStatus    = "paid";
    order.paymentMethod    = "monthly_settlement";
    order.paymentReference = paymentReference;
    order.paymentQrText    = buildMonthlyPaymentQrText(requesterId, order.payableAmount, order.billingMonth);
    order.paidAt           = paidAt;
    order.paidAmount       = order.payableAmount;
    order.pendingAmount    = 0;
  });

  await Promise.all(orders.map((order) => order.save()));

  return {
    paymentReference,
    paidAt,
    totalPaid: orders.reduce((sum, o) => (sum || 0) + parseFloat(o.payableAmount || 0), 0),
    months:    selectedMonths,
    createdBy: actorId
  };
}
