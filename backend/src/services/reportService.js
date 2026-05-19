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

  const report = {
    "Employee Orders": { label: "Standard Employee Orders", financials: { totalActualCost: 0, totalCompanyContribution: 0, totalPayableAmount: 0 }, employees: {}, mealBreakdown: { breakfast: 0, lunch: 0, snacks: 0 } },
    "Visitor Orders": { label: "Visitor Orders", financials: { totalActualCost: 0, totalCompanyContribution: 0, totalPayableAmount: 0 }, entries: [], mealBreakdown: { breakfast: 0, lunch: 0, snacks: 0 } },
    "Offline Recovery (Employees)": { label: "Offline Recovery (Employees)", financials: { totalActualCost: 0, totalCompanyContribution: 0, totalPayableAmount: 0 }, employees: {}, mealBreakdown: { breakfast: 0, lunch: 0, snacks: 0 } },
    "Special Orders (HR Approved)": { label: "Special Orders (HR Approved)", financials: { totalActualCost: 0, totalCompanyContribution: 0, totalPayableAmount: 0 }, entries: [], mealBreakdown: { breakfast: 0, lunch: 0, snacks: 0 } },
    "Bulk Event Orders": { label: "Bulk Event Orders (HR)", financials: { totalActualCost: 0, totalCompanyContribution: 0, totalPayableAmount: 0 }, entries: [], mealBreakdown: { breakfast: 0, lunch: 0, snacks: 0 } }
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
    } else if (order.source === "HR_SPECIAL" || (order.source === "EXCEL" && order.requesterCategory === "Special Guest (Offline)")) {
      category = "Special Orders (HR Approved)";
    } else if (order.source === "EXCEL") {
      category = "Offline Recovery (Employees)";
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

    if (order.mealType === "breakfast") catData.mealBreakdown.breakfast += (order.quantity || 1);
    else if (order.mealType === "lunch") catData.mealBreakdown.lunch += (order.quantity || 1);
    else if (order.mealType === "snacks") catData.mealBreakdown.snacks += (order.quantity || 1);

    if (category === "Special Orders (HR Approved)" || category === "Visitor Orders" || category === "Bulk Event Orders") {
      const parsedNote = order.reason ? (order.reason.includes("|") ? order.reason.split("|")[0]?.trim() : order.reason) : "";
      const parsedAuth = order.reason ? (order.reason.includes("|") ? order.reason.split("|")[1]?.trim() : order.reason) : "System Verified";
      
      const entryName = order.requesterName;
      const entryDesig = order.department ? `${order.department} | ${order.requesterDesignation || 'Guest'}` : (order.requesterDesignation || (category === "Visitor Orders" ? "Visitor" : "Guest"));
      const entryNote = (category === "Bulk Event Orders") ? (parsedNote || "Cost Total Beared by Company") : (parsedNote || (category === "Visitor Orders" ? "100% Company Borne" : "Cost Total Beared by Company"));

      catData.entries.push({
        date: order.date,
        designation: entryDesig,
        name: entryName,
        meal: order.mealLabel,
        qty: order.quantity,
        price: order.price,
        total: orig,
        approvedBy: parsedAuth,
        paidAt: (order.paidAt || order.createdAt) ? new Date(order.paidAt || order.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : "N/A",
        method: order.paymentMethod || "Co. Subsidy",
        note: entryNote
      });
    } else {
      const empId = order.requesterId;
      if (!catData.employees[empId]) {
        catData.employees[empId] = {
          id: empId,
          name: order.requesterName,
          category: order.requesterCategory,
          designation: order.requesterDesignation || "",
          breakfast: 0, lunch: 0, snacks: 0,
          totalActualCost: 0, totalCompanyContribution: 0, totalPayableAmount: 0
        };
      }
      const empData = catData.employees[empId];
      if (order.mealType === "breakfast") empData.breakfast += order.quantity;
      else if (order.mealType === "lunch") empData.lunch += order.quantity;
      else if (order.mealType === "snacks") empData.snacks += order.quantity;

      empData.totalActualCost = (empData.totalActualCost || 0) + orig;
      empData.totalCompanyContribution = (empData.totalCompanyContribution || 0) + contrib;
      empData.totalPayableAmount = (empData.totalPayableAmount || 0) + pay;
    }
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
