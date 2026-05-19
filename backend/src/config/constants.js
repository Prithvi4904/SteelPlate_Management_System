export const MEAL_CONFIG = {
  breakfast: {
    label: "Breakfast",
    startHour: 9,
    endHour: 10,
    cutoffMinutes: 30,
    price: 45
  },
  lunch: {
    label: "Lunch",
    startHour: 13,
    endHour: 14,
    cutoffMinutes: 30,
    price: 95
  },
  snacks: {
    label: "Evening Snacks",
    startHour: 17,
    endHour: 18,
    cutoffMinutes: 30,
    price: 40
  }
};

export const WORKING_DAYS = [1, 2, 3, 4, 5];

export const ROLES = {
  employee: "employee",
  visitor: "visitor",
  staff: "staff",
  hr: "hr"
};

export const EMPLOYEE_CATEGORIES = {
  officer: "Officer",
  nonOfficer: "Non-Officer",
  vendor: "Vendor Employee"
};

export const COMPANY_CONTRIBUTION_RATES = {
  "Officer": 0.75,
  "Non-Officer": 0.50,
  "Vendor Employee": 0.25,
  "visitor": 1.0
};

export const BULK_ADVANCE_HOURS = 4;

export const USER_STATUS = {
  active: "active",
  inactive: "inactive"
};


