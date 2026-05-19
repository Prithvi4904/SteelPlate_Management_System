import { WORKING_DAYS } from "../config/constants.js";

export function formatDate(date) {
  return date.toISOString().split("T")[0];
}

export function parseDate(value) {
  return new Date(`${value}T00:00:00`);
}

export function getDayName(date) {
  return date.toLocaleDateString("en-US", { weekday: "long" });
}

export function isWorkingDay(date) {
  return WORKING_DAYS.includes(date.getDay());
}

export function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function rangeOfWorkingDates(startDate, endDate) {
  const dates = [];
  let cursor = new Date(startDate);

  while (cursor <= endDate) {
    if (isWorkingDay(cursor)) {
      dates.push(formatDate(cursor));
    }
    cursor = addDays(cursor, 1);
  }

  return dates;
}
