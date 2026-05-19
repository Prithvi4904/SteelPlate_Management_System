import { AppError } from "../utils/AppError.js";

function isEmpty(value) {
  return value === undefined || value === null || `${value}`.trim() === "";
}

export function validateBody(rules) {
  return (req, _res, next) => {
    for (const rule of rules) {
      const value = req.body[rule.field];

      if (rule.required && isEmpty(value)) {
        return next(new AppError(rule.message || `${rule.field} is required.`, 422));
      }

      if (!isEmpty(value) && rule.pattern && !rule.pattern.test(String(value))) {
        return next(new AppError(rule.message || `${rule.field} format is invalid.`, 422));
      }

      if (!isEmpty(value) && typeof rule.min === "number" && Number(value) < rule.min) {
        return next(new AppError(rule.message || `${rule.field} must be at least ${rule.min}.`, 422));
      }
    }

    next();
  };
}
