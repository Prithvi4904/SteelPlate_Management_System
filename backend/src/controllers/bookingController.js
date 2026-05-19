import {
  addReview,
  getDashboardData,
  getReviews,
  getStaffView,
  placeBulkOrder,
  placeMonthlyOrders,
  placeOrder,    
  verifyToken,
  cancelOrder,
  respondToReview,
  getSpecialOrders,
  updateOrderQuantity,
  getPendingPaymentsSummary,
  bulkSettlePayments
} from "../services/bookingService.js";
import { getEmployeeSummary, getHrSummary } from "../services/analyticsService.js";
import { settleEmployeePayments, getPendingEmployeePayments } from "../services/paymentService.js";
import { getSystemSettings, updateMealConfig, updateWeeklyMenu, updateRolePricing } from "../services/settingsService.js";

export function handleDashboard(req, res) {
  getDashboardData()
    .then((data) => res.json(data))
    .catch((error) => res.status(500).json({ message: error.message }));
}

export async function handlePlaceOrder(req, res, next) {
  try {
    const order = await placeOrder({
      user: req.user,
      date: req.body.date,
      mealType: req.body.mealType,
      quantity: req.body.quantity
    });
    res.json(order);
  } catch (error) {
    next(error);
  }
}

export async function handleMonthlyOrder(req, res, next) {
  try {
    const orders = await placeMonthlyOrders({
      user: req.user,
      mealType: req.body.mealType,
      startDate: req.body.startDate,
      endDate: req.body.endDate
    });
    res.json(orders);
  } catch (error) {
    next(error);
  }
}

export async function handleBulkOrder(req, res, next) {
  try {
    const order = await placeBulkOrder({
      user: req.user,
      date: req.body.date,
      mealType: req.body.mealType,
      quantity: req.body.quantity,
      note: req.body.note
    });
    res.json(order);
  } catch (error) {
    next(error);
  }
}

export async function handleEmployeeSummary(req, res, next) {
  try {
    const requesterId = req.user.role === "hr" ? req.params.requesterId : req.user.employeeId;
    res.json(await getEmployeeSummary(requesterId));
  } catch (error) {
    next(error);
  }
}

export const handleHrSummary = async (req, res, next) => {
  try {
    const { month } = req.query;
    res.json(await getHrSummary(month));
  } catch (error) {
    next(error);
  }
};

export async function handleEmployeePayments(req, res) {
  const requesterId = req.user.role === "hr" ? req.params.requesterId : req.user.employeeId;
  res.json(await getPendingEmployeePayments(requesterId));
}

export async function handleSettleEmployeePayments(req, res, next) {
  try {
    const requesterId = req.user.role === "hr" ? req.params.requesterId : req.user.employeeId;
    const result = await settleEmployeePayments({
      requesterId,
      months: req.body.months,
      actorId: req.user.employeeId || req.user.username
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function handleStaffView(req, res, next) {
  try {
    const view = await getStaffView();
    res.json(view);
  } catch (error) {
    next(error);
  }
}

export async function handleVerifyToken(req, res, next) {
  try {
    const order = await verifyToken(req.body.tokenNumber);
    res.json(order);
  } catch (error) {
    next(error);
  }
}

export async function handleAddReview(req, res, next) {
  try {
    const review = await addReview({
      tokenNumber: req.body.tokenNumber,
      rating: req.body.rating,
      comment: req.body.comment,
      user: req.user
    });
    res.json(review);
  } catch (error) {
    next(error);
  }
}

export async function handleReviews(req, res, next) {
  try {
    res.json(await getReviews());
  } catch (error) {
    next(error);
  }
}

export async function handleRespondToReview(req, res, next) {
  try {
    const result = await respondToReview({
      reviewId: req.params.id,
      response: req.body.response
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function handleSettings(req, res, next) {
  try {
    res.json(await getSystemSettings());
  } catch (error) {
    next(error);
  }
}

export async function handleUpdateMenu(req, res, next) {
  try {
    const settings = await updateWeeklyMenu(req.body.weeklyMenu);
    res.json(settings);
  } catch (error) {
    next(error);
  }
}

export async function handleUpdateMealConfig(req, res, next) {
  try {
    const settings = await updateMealConfig(req.body.mealConfig);
    res.json(settings);
  } catch (error) {
    next(error);
  }
}
export async function handleGenerateReport(req, res, next) {
  try {
    const { fromDate, toDate } = req.query;
    // Late import to avoid circular dependencies if any, though regular import is fine
    const { generateReport } = await import("../services/reportService.js");
    const report = await generateReport({ fromDate, toDate });
    res.json(report);
  } catch (error) {
    next(error);
  }
}

export async function handleCancelOrder(req, res, next) {
  try {
    const result = await cancelOrder({
      tokenNumber: req.body.tokenNumber,
      user: req.user
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
}
export async function handleUpdateRolePricing(req, res, next) {
  try {
    const settings = await updateRolePricing(req.body.rolePricing);
    res.json(settings);
  } catch (error) {
    next(error);
  }
}

export async function handleSpecialOrder(req, res, next) {
  try {
    const { employeeId = "GUEST", guestName, mealType, date, quantity = 1, hostName = "" } = req.body;
    const mockUser = {
      role: employeeId === "GUEST" ? "visitor" : "employee",
      employeeId: (employeeId && employeeId !== "GUEST") ? employeeId : "HR-GUEST",
      name: guestName || (employeeId === "GUEST" ? "Special Guest" : employeeId),
      employeeCategory: employeeId === "GUEST" ? "visitor" : "Officer",
      department: hostName ? `Guest of ${hostName}` : "HR Authorized"
    };

    const result = await placeOrder({
      date,
      mealType,
      quantity,
      user: mockUser,
      source: "HR_SPECIAL",
      isSpecial: true,
      reason: hostName ? `Guest for ${hostName} | Authorized by ${req.user.name}` : `Authorized by ${req.user.name} | HR Special`
    });

    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function handleGetSpecialOrders(req, res, next) {
  try {
    const orders = await getSpecialOrders();
    res.json(orders);
  } catch (error) {
    next(error);
  }
}

export async function handleUpdateOrderQuantity(req, res, next) {
  try {
    const { id } = req.params;
    const { quantity } = req.body;
    const order = await updateOrderQuantity({ orderId: id, quantity });
    res.json(order);
  } catch (error) {
    next(error);
  }
}

export async function handleGetPendingPaymentsSummary(req, res, next) {
  try {
    const { month } = req.query;
    if (!month) throw new Error("Month is required.");
    const summary = await getPendingPaymentsSummary(month);
    res.json(summary);
  } catch (error) {
    next(error);
  }
}

export async function handleBulkSettlePayments(req, res, next) {
  try {
    const { month, requesterIds } = req.body;
    const result = await bulkSettlePayments({ month, requesterIds });
    res.json(result);
  } catch (error) {
    next(error);
  }
}

