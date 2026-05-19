import { loginStaff, registerEmployee, registerVisitor } from "../services/authService.js";
import { getEmployeeSummary, getHrSummary } from "../services/analyticsService.js";
import { getOrdersByRequester } from "../services/bookingService.js";

export async function handleEmployeeRegister(req, res, next) {
  try {
    const auth = await registerEmployee(req.body);
    const summary = await getEmployeeSummary(auth.user.employeeId);
    res.json({ ...auth, summary });
  } catch (error) {
    next(error);
  }
}

export async function handleVisitorRegister(req, res, next) {
  try {
    const auth = await registerVisitor(req.body);
    const history = await getOrdersByRequester(auth.user.visitorId);
    res.json({ ...auth, history });
  } catch (error) {
    next(error);
  }
}

export async function handleStaffLogin(req, res, next) {
  try {
    const auth = await loginStaff(req.body);
    const payload = auth.user.role === "hr"
      ? { hrSummary: await getHrSummary(), history: await getEmployeeSummary(auth.user.employeeId) }
      : {};

    res.json({ ...auth, ...payload });
  } catch (error) {
    next(error);
  }
}

export async function handleCurrentUser(req, res) {
  res.json({ user: req.user });
}
