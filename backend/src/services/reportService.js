import { Order } from "../models/Order.js";
import { Op } from "sequelize";
import { syncOrderStatuses } from "./bookingService.js";

export async function generateReport({ fromDate, toDate }) {
  await syncOrderStatuses();
  const orders = await Order.findAll({
    where: {
      date: { [Op.between]: [fromDate, toDate] }
    }
  });

  const createCat = (label) => ({
    label,
    financials: { totalActualCost: 0, totalCompanyContribution: 0, totalPayableAmount: 0, offlineCost: 0, onlineCost: 0 },
    totalOrders: 0, offlineOrders: 0, onlineOrders: 0,
    employees: {},
    mealBreakdown: { breakfast: 0, lunch: 0, snacks: 0 }
  });

  const report = {
    "Employee Orders": createCat("Standard Employee Orders"),
    "Visitor Orders": createCat("Visitor Orders"),
    "Special Orders (HR Approved)": createCat("Special Orders (HR Approved)"),
    "Bulk Event Orders": createCat("Bulk Event Orders (HR)")
  };

  const wastageStats = {
    cancelledCount: 0,
    servedCount: 0,
    notTakenCount: 0,
    confirmedCount: 0,
    byCategory: {} // { "Officer": { breakfast: 0, lunch: 0, snacks: 0, total: 0 } }
  };

  orders.forEach((order) => {
    // Wastage Logic First (Regardless of categorization)
    if (order.status === "cancelled") {
      wastageStats.cancelledCount += (order.quantity || 1);
      return; // Skip cancelled orders for all other financial/meal logic
    }

    if (order.status === "served") {
      wastageStats.servedCount += (order.quantity || 1);
    } else if (order.status === "not_taken") {
      wastageStats.notTakenCount += (order.quantity || 1);
      
      const cat = order.requesterCategory || "Other";
      if (!wastageStats.byCategory[cat]) {
        wastageStats.byCategory[cat] = { breakfast: 0, lunch: 0, snacks: 0, total: 0 };
      }
      wastageStats.byCategory[cat][order.mealType] += (order.quantity || 1);
      wastageStats.byCategory[cat].total += (order.quantity || 1);
    } else if (order.status === "confirmed") {
      wastageStats.confirmedCount += (order.quantity || 1);
    }

    // Visitor Exclusion Logic for Financials
    const isVisitor = order.userRole === "visitor" && order.source !== "HR_SPECIAL";
    const isUnpaidNotTaken = order.status === "not_taken" && order.paymentStatus !== "paid" && order.paymentStatus !== "completed";
    
    if (isVisitor && isUnpaidNotTaken) {
      return; // Skip this order for financial reporting
    }

    let category = "Employee Orders";

    // Categorization logic
    if (order.source === "bulk") {
      category = "Bulk Event Orders";
    } else if (order.source === "HR_SPECIAL" || (order.source === "EXCEL" && (order.requesterCategory === "Special Guest (Offline)" || order.requesterCategory === "All Company Beared Cost and Orders"))) {
      category = "Special Orders (HR Approved)";
    } else if (order.userRole === "visitor") {
      category = "Visitor Orders";
    }

    const orig = parseFloat(order.originalPrice || 0);
    const contrib = parseFloat(order.companyContribution || 0);
    const pay = order.payableAmount !== undefined && order.payableAmount !== null ? parseFloat(order.payableAmount) : parseFloat(order.totalAmount || 0);

    const catData = report[category];
    catData.financials.totalActualCost = (catData.financials.totalActualCost || 0) + orig;
    catData.financials.totalCompanyContribution = (catData.financials.totalCompanyContribution || 0) + contrib;
    catData.financials.totalPayableAmount = (catData.financials.totalPayableAmount || 0) + pay;
    catData.totalOrders = (catData.totalOrders || 0) + (order.quantity || 1);

    if (order.source === "EXCEL") {
      catData.offlineOrders += (order.quantity || 1);
      catData.financials.offlineCost += orig;
    } else {
      catData.onlineOrders += (order.quantity || 1);
      catData.financials.onlineCost += orig;
    }

    if (order.mealType === "breakfast") catData.mealBreakdown.breakfast += (order.quantity || 1);
    else if (order.mealType === "lunch") catData.mealBreakdown.lunch += (order.quantity || 1);
    else if (order.mealType === "snacks") catData.mealBreakdown.snacks += (order.quantity || 1);

    const empId = order.requesterId || `GUEST-${order.id || Math.random().toString().slice(2, 8)}`;
    if (!catData.employees[empId]) {
      const entryDesig = order.department ? `${order.department} | ${order.requesterDesignation || 'Guest'}` : (order.requesterDesignation || (category === "Visitor Orders" ? "Visitor" : "Guest"));
      catData.employees[empId] = {
        id: empId,
        name: order.requesterName || "Unknown",
        category: order.requesterCategory || (category === "Visitor Orders" ? "Visitor" : "Guest"),
        designation: entryDesig,
        breakfast: 0, lunch: 0, snacks: 0,
        totalActualCost: 0, totalCompanyContribution: 0, totalPayableAmount: 0,
        totalOrders: 0,
        offlineOrders: 0, offlineCost: 0,
        offlineBreakdown: { bf: 0, ln: 0, sn: 0 },
        onlineOrders: 0, onlineCost: 0,
        onlineBreakdown: { bf: 0, ln: 0, sn: 0 },
        orders: []
      };
    }
    const empData = catData.employees[empId];
    if (order.mealType === "breakfast") empData.breakfast += (order.quantity || 1);
    else if (order.mealType === "lunch") empData.lunch += (order.quantity || 1);
    else if (order.mealType === "snacks") empData.snacks += (order.quantity || 1);

    empData.totalActualCost += orig;
    empData.totalCompanyContribution += contrib;
    empData.totalPayableAmount += pay;
    empData.totalOrders += (order.quantity || 1);

    let shortMeal = "ln";
    if (order.mealType === "breakfast") shortMeal = "bf";
    if (order.mealType === "snacks") shortMeal = "sn";

    if (order.source === "EXCEL") {
      empData.offlineOrders += (order.quantity || 1);
      empData.offlineCost += orig;
      empData.offlineBreakdown[shortMeal] += (order.quantity || 1);
    } else {
      empData.onlineOrders += (order.quantity || 1);
      empData.onlineCost += orig;
      empData.onlineBreakdown[shortMeal] += (order.quantity || 1);
    }

    empData.orders.push({
      date: order.date,
      mealLabel: order.mealLabel,
      quantity: order.quantity || 1,
      source: order.source,
      originalPrice: orig,
      companyContribution: contrib,
      payableAmount: pay,
      tokenNumber: order.tokenNumber,
      reason: order.reason,
      id: order.id,
      status: order.status
    });
  });

  // Calculate Wastage Percentage
  const totalActioned = wastageStats.servedCount + wastageStats.notTakenCount;
  wastageStats.wastagePercentage = totalActioned > 0 ? ((wastageStats.notTakenCount / totalActioned) * 100).toFixed(1) : 0;

  // Detect price variations
  const priceVariations = {};
  orders.forEach(o => {
    if (o.status === "cancelled") return;
    const key = o.mealLabel;
    if (!priceVariations[key]) priceVariations[key] = new Set();
    priceVariations[key].add(o.price);
  });

  const priceHistoryNotes = [];
  Object.entries(priceVariations).forEach(([label, prices]) => {
    if (prices.size > 1) {
      const sortedPrices = Array.from(prices).sort((a, b) => a - b);
      priceHistoryNotes.push(`Note: ${label} prices varied in this period (Rs. ${sortedPrices.join(', Rs. ')}). Calculations use actual execution prices.`);
    }
  });

  const formattedReport = Object.entries(report).map(([key, cat]) => ({
    categoryKey: key,
    ...cat,
    employees: cat.employees ? Object.values(cat.employees).sort((a, b) => b.totalActualCost - a.totalActualCost) : null
  }));

  return {
    period: { fromDate, toDate },
    totalOverallCost: formattedReport.reduce((sum, cat) => sum + cat.financials.totalActualCost, 0),
    data: formattedReport,
    wastage: wastageStats,
    priceHistoryNotes
  };
}
