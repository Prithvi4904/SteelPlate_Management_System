import { Order, User } from "../models/index.js";
import { getOrdersByRequester, getStaffView } from "./bookingService.js";
import { getDayName, parseDate } from "../utils/dateUtils.js";

export async function getEmployeeSummary(requesterId) {
  const user = await User.findOne({ where: { employeeId: requesterId }, raw: true });
  const rawHistory = await getOrdersByRequester(requesterId);
  const history = rawHistory.map(order => {
    if (order.userRole === "visitor") {
      const orig = parseFloat(order.originalPrice || order.totalAmount || 0);
      return {
        ...order,
        companyContribution: orig,
        payableAmount: 0,
        pendingAmount: 0,
        paidAmount: order.status === 'served' ? 0 : order.paidAmount, // Visual consistency
        paymentStatus: 'paid',
        paymentMethod: 'company_subsidy'
      };
    }
    return order;
  }).filter(o => o.source !== "bulk" && o.source !== "HR_SPECIAL");

  // Filter for non-cancelled orders for financial totals
  // Exclude bulk and special orders from personal ledger as they are company-borne hospitality
  const activeHistory = history.filter(o =>
    o.status !== "cancelled" &&
    o.source !== "bulk" &&
    o.source !== "HR_SPECIAL"
  );

  // Calculations moved below the byMonth reduce for accuracy

  const byMonth = activeHistory.reduce((acc, order) => {
    const monthKey = order.billingMonth || order.date.slice(0, 7);
    if (!acc[monthKey]) {
      acc[monthKey] = { month: monthKey, originalCost: 0, companyContribution: 0, payableAmount: 0, paidAmount: 0, pendingAmount: 0, orders: 0, days: {} };
    }
    const isVisitor = order.userRole === "visitor";
    const orig = parseFloat(order.originalPrice || order.totalAmount || 0);
    const contrib = isVisitor ? orig : parseFloat(order.companyContribution || 0);
    const pay = order.payableAmount !== undefined && order.payableAmount !== null ? parseFloat(order.payableAmount) : parseFloat(order.totalAmount || 0);

    acc[monthKey].originalCost = (acc[monthKey].originalCost || 0) + orig;
    acc[monthKey].companyContribution = (acc[monthKey].companyContribution || 0) + contrib;
    acc[monthKey].payableAmount = (acc[monthKey].payableAmount || 0) + pay;
    acc[monthKey].orders += order.quantity;

    acc[monthKey].paidAmount = (acc[monthKey].paidAmount || 0) + (isVisitor ? 0 : parseFloat(order.paidAmount || 0));
    acc[monthKey].pendingAmount = (acc[monthKey].pendingAmount || 0) + (isVisitor ? 0 : parseFloat(order.pendingAmount || 0));

    if (!acc[monthKey].days[order.date]) {
      acc[monthKey].days[order.date] = { originalCost: 0, companyContribution: 0, payableAmount: 0 };
    }
    acc[monthKey].days[order.date].originalCost = (acc[monthKey].days[order.date].originalCost || 0) + orig;
    acc[monthKey].days[order.date].companyContribution = (acc[monthKey].days[order.date].companyContribution || 0) + contrib;
    acc[monthKey].days[order.date].payableAmount = (acc[monthKey].days[order.date].payableAmount || 0) + pay;

    return acc;
  }, {});

  const totalExpense = Object.values(byMonth).reduce((sum, m) => sum + m.originalCost, 0);
  const totalCompanyContribution = Object.values(byMonth).reduce((sum, m) => sum + m.companyContribution, 0);
  const totalPayable = Object.values(byMonth).reduce((sum, m) => sum + m.payableAmount, 0);
  const pendingExpense = Object.values(byMonth).reduce((sum, m) => sum + m.pendingAmount, 0);
  const paidExpense = Object.values(byMonth).reduce((sum, m) => sum + m.paidAmount, 0);

  return {
    user: user ? { name: user.name, employeeId: user.employeeId, designation: user.designation, department: user.department } : null,
    history, // Keep full history for the table list
    totalExpense,
    totalCompanyContribution,
    totalPayable,
    pendingExpense,
    paidExpense,
    byDay: activeHistory.reduce((acc, order) => {
      if (!acc[order.date]) acc[order.date] = { originalCost: 0, companyContribution: 0, payableAmount: 0 };
      acc[order.date].originalCost = (acc[order.date].originalCost || 0) + parseFloat(order.originalPrice || order.totalAmount || 0);
      acc[order.date].companyContribution = (acc[order.date].companyContribution || 0) + parseFloat(order.companyContribution || 0);
      acc[order.date].payableAmount = (acc[order.date].payableAmount || 0) + (order.payableAmount !== undefined && order.payableAmount !== null ? parseFloat(order.payableAmount) : parseFloat(order.totalAmount || 0));
      return acc;
    }, {}),
    byMonth: Object.values(byMonth).sort((a, b) => b.month.localeCompare(a.month))
  };
}

export async function getHrSummary(month) {
  const query = { where: {} };

  const allOrders = await Order.findAll({ raw: true });

  // Filter out cancelled orders for financial summaries
  let activeOrders = allOrders.filter(o => o.status !== "cancelled");

  if (month) {
    activeOrders = activeOrders.filter(o => {
      const orderMonth = o.billingMonth || o.date.slice(0, 7);
      return orderMonth === month;
    });
  }

  const costsByCategory = activeOrders.reduce((acc, order) => {
    let cat = order.requesterCategory || "Unknown";
    // Group all hospitality/bulk/special orders into one audit-friendly category
    if (order.source === "bulk" || order.source === "HR_SPECIAL") {
      cat = "Special Guest (Offline)";
    }

    if (!acc[cat]) {
      acc[cat] = { category: cat, actualCost: 0, companyContribution: 0, employeePayable: 0, orders: 0, bf: 0, ln: 0, sn: 0 };
    }
    acc[cat].actualCost = (acc[cat].actualCost || 0) + parseFloat(order.originalPrice || order.totalAmount || 0);
    acc[cat].companyContribution = (acc[cat].companyContribution || 0) + parseFloat(order.companyContribution || 0);
    acc[cat].employeePayable = (acc[cat].employeePayable || 0) + (order.payableAmount !== undefined && order.payableAmount !== null ? parseFloat(order.payableAmount) : parseFloat(order.totalAmount || 0));
    acc[cat].orders += order.quantity;

    if (order.mealType === "breakfast") acc[cat].bf += order.quantity;
    else if (order.mealType === "lunch") acc[cat].ln += order.quantity;
    else if (order.mealType === "snacks") acc[cat].sn += order.quantity;

    return acc;
  }, {});

  const orderAnalytics = activeOrders.reduce((acc, order) => {
    const monthKey = order.billingMonth || order.date.slice(0, 7);
    if (!acc[monthKey]) {
      acc[monthKey] = {
        month: monthKey,
        meals: {
          breakfast: { qty: 0, people: new Set() },
          lunch: { qty: 0, people: new Set() },
          snacks: { qty: 0, people: new Set() }
        },
        roles: {}
      };
    }

    const mealData = acc[monthKey].meals[order.mealType];
    if (mealData) {
      mealData.qty += order.quantity;
      mealData.people.add(order.requesterId);
    }

    let cat = order.requesterCategory || "Unknown";
    if (order.source === "bulk" || order.source === "HR_SPECIAL") {
      cat = "Special Guest (Offline)";
    }
    if (!acc[monthKey].roles[cat]) {
      acc[monthKey].roles[cat] = { qty: 0, people: new Set() };
    }
    acc[monthKey].roles[cat].qty += order.quantity;
    acc[monthKey].roles[cat].people.add(order.requesterId);

    return acc;
  }, {});

  const formattedOrderAnalytics = Object.values(orderAnalytics).map(row => ({
    month: row.month,
    meals: {
      breakfast: { qty: row.meals.breakfast.qty, people: row.meals.breakfast.people.size },
      lunch: { qty: row.meals.lunch.qty, people: row.meals.lunch.people.size },
      snacks: { qty: row.meals.snacks.qty, people: row.meals.snacks.people.size }
    },
    roles: Object.entries(row.roles).reduce((acc, [role, data]) => {
      acc[role] = { qty: data.qty, people: data.people.size };
      return acc;
    }, {})
  })).sort((a, b) => b.month.localeCompare(a.month));

  const payablesByEmployee = activeOrders.reduce((acc, order) => {
    if (order.userRole === "visitor" && order.requesterId.startsWith("VIS-")) return acc; // Skip guest accounts unless attached to employee

    const key = order.requesterId;
    if (!acc[key]) {
      acc[key] = {
        requesterId: key,
        requesterName: order.requesterName,
        requesterCategory: order.requesterCategory,
        department: order.department,
        amount: 0,
        pendingAmount: 0,
        paidAmount: 0,
        byMonth: {},
        orders: 0
      };
    }
    const pay = order.payableAmount !== undefined && order.payableAmount !== null ? parseFloat(order.payableAmount) : parseFloat(order.totalAmount || 0);
    acc[key].amount = (acc[key].amount || 0) + pay;
    acc[key].orders += order.quantity;

    acc[key].paidAmount = (acc[key].paidAmount || 0) + parseFloat(order.paidAmount || 0);
    acc[key].pendingAmount = (acc[key].pendingAmount || 0) + parseFloat(order.pendingAmount || 0);

    const monthKey = order.billingMonth || order.date.slice(0, 7);
    if (!acc[key].byMonth[monthKey]) {
      acc[key].byMonth[monthKey] = { month: monthKey, amount: 0, paidAmount: 0, pendingAmount: 0, orders: 0 };
    }
    acc[key].byMonth[monthKey].amount = (acc[key].byMonth[monthKey].amount || 0) + pay;
    acc[key].byMonth[monthKey].orders += order.quantity;
    acc[key].byMonth[monthKey].paidAmount = (acc[key].byMonth[monthKey].paidAmount || 0) + parseFloat(order.paidAmount || 0);
    acc[key].byMonth[monthKey].pendingAmount = (acc[key].byMonth[monthKey].pendingAmount || 0) + parseFloat(order.pendingAmount || 0);
    
    return acc;
  }, {});

  const payablesByVisitor = activeOrders.reduce((acc, order) => {
    if (order.userRole !== "visitor") return acc;
    const key = order.requesterId;
    if (!acc[key]) {
      acc[key] = {
        requesterId: key,
        requesterName: order.requesterName,
        requesterCategory: "Visitor",
        department: "Guest",
        amount: 0,
        pendingAmount: 0,
        paidAmount: 0,
        byMonth: {},
        orders: 0
      };
    }
    const pay = order.payableAmount !== undefined && order.payableAmount !== null ? parseFloat(order.payableAmount) : parseFloat(order.totalAmount || 0);
    acc[key].amount = (acc[key].amount || 0) + pay;
    acc[key].orders += order.quantity;
    acc[key].paidAmount = (acc[key].paidAmount || 0) + parseFloat(order.paidAmount || 0);
    acc[key].pendingAmount = (acc[key].pendingAmount || 0) + parseFloat(order.pendingAmount || 0);

    const monthKey = order.billingMonth || order.date.slice(0, 7);
    if (!acc[key].byMonth[monthKey]) {
      acc[key].byMonth[monthKey] = { month: monthKey, amount: 0, paidAmount: 0, pendingAmount: 0, orders: 0 };
    }
    acc[key].byMonth[monthKey].amount = (acc[key].byMonth[monthKey].amount || 0) + pay;
    acc[key].byMonth[monthKey].orders += order.quantity;
    acc[key].byMonth[monthKey].paidAmount = (acc[key].byMonth[monthKey].paidAmount || 0) + parseFloat(order.paidAmount || 0);
    acc[key].byMonth[monthKey].pendingAmount = (acc[key].byMonth[monthKey].pendingAmount || 0) + parseFloat(order.pendingAmount || 0);
    
    return acc;
  }, {});

  const mealTypeStats = activeOrders.reduce((acc, o) => {
    acc[o.mealType] = (acc[o.mealType] || 0) + o.quantity;
    return acc;
  }, {});

  const dayOfWeekStats = activeOrders.reduce((acc, o) => {
    const day = getDayName(parseDate(o.date));
    acc[day] = (acc[day] || 0) + o.quantity;
    return acc;
  }, {});

  const roleStats = activeOrders.reduce((acc, o) => {
    let role = o.requesterCategory || "Unknown";
    if (o.source === "bulk" || o.source === "HR_SPECIAL") {
      role = "Special Guest (Offline)";
    }
    acc[role] = (acc[role] || 0) + o.quantity;
    return acc;
  }, {});

  const dayMealBreakdown = activeOrders.reduce((acc, o) => {
    const day = getDayName(parseDate(o.date));
    if (!acc[day]) acc[day] = { breakfast: 0, lunch: 0, snacks: 0 };
    acc[day][o.mealType] += o.quantity;
    return acc;
  }, {});

  const trendMap = activeOrders.reduce((acc, order) => {
    const dateKey = order.date;
    if (!acc[dateKey]) acc[dateKey] = { name: dateKey, breakfast: 0, lunch: 0, snacks: 0 };
    acc[dateKey][order.mealType] = (acc[dateKey][order.mealType] || 0) + order.quantity;
    return acc;
  }, {});

  const trendData = Object.values(trendMap).sort((a, b) => a.name.localeCompare(b.name)).slice(-30);

  return {
    costsByCategory: Object.values(costsByCategory),
    orderAnalytics: formattedOrderAnalytics,
    payablesByEmployee: Object.values(payablesByEmployee),
    payablesByVisitor: Object.values(payablesByVisitor),
    visitorOrders: activeOrders.filter(o => o.userRole === "visitor"),
    orderVolume: activeOrders.length,
    chartData: {
      trendData,
      mealTypeStats: Object.entries(mealTypeStats).map(([name, value]) => ({ name, value })),
      dayOfWeekStats: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
        .map(day => ({ name: day, value: dayOfWeekStats[day] || 0 })),
      roleStats: Object.entries(roleStats).map(([name, value]) => ({ name, value })),
      dayMealBreakdown
    }
  };
}

