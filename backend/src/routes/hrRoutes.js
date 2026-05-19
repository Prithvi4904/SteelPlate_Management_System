import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import multer from "multer";
import { addUser, getUsers, removeUser, uploadOfflineOrders } from "../controllers/hrController.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";
import { ROLES } from "../config/constants.js";

const router = express.Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const upload = multer({ dest: "uploads/" }); // Temporary storage for uploaded files

router.get(
  "/users",
  requireAuth,
  requireRole(ROLES.hr),
  getUsers
);

router.post(
  "/users",
  requireAuth,
  requireRole(ROLES.hr),
  addUser
);

router.delete(
  "/users/:id",
  requireAuth,
  requireRole(ROLES.hr),
  removeUser
);

router.post(
  "/upload-offline",
  requireAuth,
  requireRole(ROLES.hr),
  upload.single("file"),
  uploadOfflineOrders
);

router.get("/download-template", (req, res) => {
  const filePath = path.join(__dirname, "..", "..", "public", "templates", "Offline_Recovery_Template.xlsx");
  res.download(filePath, "Offline_Recovery_Template.xlsx");
});

export default router;
