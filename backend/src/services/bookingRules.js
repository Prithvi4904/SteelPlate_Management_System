import { BULK_ADVANCE_HOURS } from "../config/constants.js";
import { getDayName, isWorkingDay, parseDate } from "../utils/dateUtils.js";
import { getMealConfigFromSettings } from "./settingsService.js";

export async function getMealConfig(mealType) {
  const mealConfig = await getMealConfigFromSettings();
  return mealConfig[mealType];
}

export async function getBookingStatus({ mealType, date, now = new Date(), quantity = 1, isBulk = false }) {
  const meal = await getMealConfig(mealType);

  if (!meal) {
    return { allowed: false, reason: "Invalid meal type selected." };
  }

  const bookingDate = parseDate(date);

  if (!isWorkingDay(bookingDate)) {
    return { allowed: false, reason: "Booking is available only for Monday to Friday working days." };
  }

  const mealCutoff = new Date(bookingDate);
  mealCutoff.setHours(meal.startHour, 0, 0, 0);

  const requiredAdvanceMinutes = isBulk || quantity > 10 ? BULK_ADVANCE_HOURS * 60 : meal.cutoffMinutes;
  mealCutoff.setMinutes(mealCutoff.getMinutes() - requiredAdvanceMinutes);

  if (now > mealCutoff) {
    return {
      allowed: false,
      reason: isBulk || quantity > 10
        ? `Bulk orders must be placed at least ${BULK_ADVANCE_HOURS} hours in advance.`
        : `Orders close ${meal.cutoffMinutes} minutes before ${meal.label.toLowerCase()}.`
    };
  }

  return {
    allowed: true,
    dayName: getDayName(bookingDate),
    mealLabel: meal.label,
    price: meal.price
  };
}
