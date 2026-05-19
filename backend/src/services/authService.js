import bcrypt from "bcryptjs";
import { Op } from "sequelize";
import { User } from "../models/index.js";
import { createAuthToken } from "./tokenService.js";
import { AppError } from "../utils/AppError.js";

function sanitizeUser(user) {
  const { passwordHash, ...safeUser } = user;
  return safeUser;
}

function buildAuthResponse(user) {
  // user is a plain object (raw:true or .get({plain:true}))
  return {
    token: createAuthToken(user),
    user:  sanitizeUser(user)
  };
}

export async function registerEmployee({ employeeId, department, phone }) {
  const user = await User.findOne({
    where: {
      employeeId,
      phone,
      role: { [Op.in]: ["employee", "hr"] }
    },
    raw: true
  });

  if (!user) {
    throw new AppError(
      "Employee verification failed. Please check employee ID, department, and phone number.",
      401
    );
  }

  // Case-insensitive department check (MySQL is case-insensitive by default, but we double-check)
  if (user.department && department &&
      user.department.toLowerCase() !== department.toLowerCase()) {
    throw new AppError(
      "Employee verification failed. Please check employee ID, department, and phone number.",
      401
    );
  }

  return buildAuthResponse(user);
}

export async function registerVisitor({ visitorId, phone }) {
  const user = await User.findOne({
    where: { visitorId, phone, role: "visitor" },
    raw: true
  });

  if (!user) {
    throw new AppError("Visitor verification failed. Please check visitor ID and phone number.", 401);
  }

  return buildAuthResponse(user);
}

export async function loginStaff({ username, password }) {
  // Must NOT use raw:true here — we need the passwordHash field for bcrypt
  const user = await User.findOne({
    where: { username, role: "staff" }
  });

  if (!user?.passwordHash) {
    throw new AppError("Invalid staff or HR credentials.", 401);
  }

  const matches = await bcrypt.compare(password, user.passwordHash);

  if (!matches) {
    throw new AppError("Invalid staff or HR credentials.", 401);
  }

  return buildAuthResponse(user.get({ plain: true }));
}
