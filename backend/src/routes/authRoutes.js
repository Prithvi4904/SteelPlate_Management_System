import { Router } from "express";
import { handleCurrentUser, handleEmployeeRegister, handleStaffLogin, handleVisitorRegister } from "../controllers/authController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { validateBody } from "../middleware/validationMiddleware.js";

const router = Router();

router.post("/employee/register", validateBody([
  { field: "employeeId", required: true },
  { field: "department", required: true },
  { field: "phone", required: true, pattern: /^\d{10}$/, message: "Phone number must be 10 digits." }
]), handleEmployeeRegister);
router.post("/visitor/register", validateBody([
  { field: "visitorId", required: true },
  { field: "phone", required: true, pattern: /^\d{10}$/, message: "Phone number must be 10 digits." }
]), handleVisitorRegister);
router.post("/staff/login", validateBody([
  { field: "username", required: true },
  { field: "password", required: true }
]), handleStaffLogin);
router.get("/me", requireAuth, handleCurrentUser);

export default router;
