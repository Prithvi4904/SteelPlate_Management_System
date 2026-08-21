import bcrypt from "bcryptjs";
import { EMPLOYEE_CATEGORIES, ROLES } from "../config/constants.js";
import { weeklyMenu } from "./menuData.js";

export const seedUsers = async () => [

  { employeeId: "TSC1001", name: "Aarav Mehta", department: "Operations", phone: "9876543210", role: ROLES.employee, employeeCategory: EMPLOYEE_CATEGORIES.officer, designation: "Senior Officer" },
  { employeeId: "TSC1002", name: "Neha Sharma", department: "Finance", phone: "9876501234", role: ROLES.employee, employeeCategory: EMPLOYEE_CATEGORIES.nonOfficer, designation: "Accountant" },
  { employeeId: "TSC1003", name: "Rahul Verma", department: "HR", phone: "9811100011", role: ROLES.hr, employeeCategory: EMPLOYEE_CATEGORIES.officer, designation: "HR Manager" },
  { employeeId: "TSC1006", name: "Riddhi Dwivedi", department: "HR", phone: "9811100022", role: ROLES.hr, employeeCategory: EMPLOYEE_CATEGORIES.officer, designation: "Assistant HR" },
  { employeeId: "TSC1007", name: "Sangita Singh", department: "HR", phone: "9811100033", role: ROLES.hr, employeeCategory: EMPLOYEE_CATEGORIES.officer, designation: "Senior HR" },
  { employeeId: "TSC1005", name: "Karan Patel", department: "Maintenance", phone: "9700001122", role: ROLES.employee, employeeCategory: EMPLOYEE_CATEGORIES.nonOfficer, designation: "Technician" },
  { employeeId: "TSC1009", name: "Richa Pandey", department: "Management", phone: "9822200011", role: ROLES.employee, employeeCategory: EMPLOYEE_CATEGORIES.officer, designation: "Management Head" },
  { employeeId: "TSC1010", name: "Arup Dutta", department: "IT", phone: "9822200022", role: ROLES.employee, employeeCategory: EMPLOYEE_CATEGORIES.officer, designation: "IT Head" },
  { employeeId: "TSC1011", name: "Saroj Bisoi", department: "IT", phone: "9822200033", role: ROLES.employee, employeeCategory: EMPLOYEE_CATEGORIES.officer, designation: "IT Head" },
  { employeeId: "TSC1004", name: "Pooja Singh", department: "Production", phone: "9898989898", role: ROLES.employee, employeeCategory: EMPLOYEE_CATEGORIES.vendor, designation: "Contract Worker" },
  { visitorId: "VIS2001", name: "Vendor Visit - Priya Nair", phone: "9000011111", role: ROLES.visitor, designation: "Vendor Guest" },
  { visitorId: "VIS2002", name: "Consultant - Rakesh Jain", phone: "9000022222", role: ROLES.visitor, designation: "Consultant" },
  { visitorId: "VIS2003", name: "Audit Guest - Sneha Roy", phone: "9000033333", role: ROLES.visitor, designation: "Auditor" },
  { visitorId: "VIS2004", name: "Intern - Anaya Sharma", phone: "9000044444", role: ROLES.visitor, designation: "Graduate Intern", department: "IT" },
  { visitorId: "VIS2005", name: "Intern - Rohan Gupta", phone: "9000055555", role: ROLES.visitor, designation: "Operations Intern", department: "Operations" },
  { visitorId: "VIS2006", name: "Intern - Simran Kaur", phone: "9000066666", role: ROLES.visitor, designation: "HR Intern", department: "HR" },
  { username: "canteen.staff", name: "Canteen Control Desk", phone: "9000099999", role: ROLES.staff, passwordHash: await bcrypt.hash("staff123", 10) }
];

export const seedOrders = [
  {
    tokenNumber: "TOK-6400",
    date: "2026-04-21",
    mealType: "lunch",
    mealLabel: "Lunch",
    dayName: "Tuesday",
    userRole: ROLES.employee,
    requesterId: "TSC1001",
    requesterName: "Aarav Mehta",
    requesterCategory: EMPLOYEE_CATEGORIES.officer,
    requesterDesignation: "Senior Officer",
    department: "Operations",
    quantity: 1,
    originalPrice: 95,
    companyContribution: 42.75,  // 45% of 95
    payableAmount: 52.25,
    price: 95,
    totalAmount: 95,
    status: "confirmed",
    source: "self",
    billingMonth: "2026-04",
    paymentStatus: "pending",
    verificationQrText: "canteen://serve?token=TOK-6400",
    menuItems: weeklyMenu.Tuesday.lunch
  },
  {
    tokenNumber: "TOK-6401",
    date: "2026-04-21",
    mealType: "snacks",
    mealLabel: "Evening Snacks",
    dayName: "Tuesday",
    userRole: ROLES.visitor,
    requesterId: "VIS2001",
    requesterName: "Vendor Visit - Priya Nair",
    requesterCategory: "visitor",
    requesterDesignation: "Vendor Guest",
    quantity: 1,
    originalPrice: 40,
    companyContribution: 4, // 10% of 40
    payableAmount: 36,
    price: 40,
    totalAmount: 40,
    status: "confirmed",
    source: "self",
    billingMonth: "2026-04",
    paymentStatus: "paid",
    paymentMethod: "upi_qr",
    paymentQrText: "upi://pay?pa=canteen.pay@tatasteel&pn=Tata%20Steel%20Canteen&am=36&cu=INR&tn=Visitor%20meal%20TOK-6401",
    paymentReference: "VIS-264001",
    paidAt: "2026-04-21T12:00:00.000Z",
    verificationQrText: "canteen://serve?token=TOK-6401",
    menuItems: weeklyMenu.Tuesday.snacks
  },
  {
    tokenNumber: "TOK-6403",
    date: "2026-05-05",
    mealType: "lunch",
    mealLabel: "Lunch",
    dayName: "Tuesday",
    userRole: ROLES.hr,
    requesterId: "TSC1003",
    requesterName: "Rahul Verma",
    requesterCategory: EMPLOYEE_CATEGORIES.officer,
    requesterDesignation: "HR Manager",
    department: "HR",
    quantity: 1,
    originalPrice: 95,
    companyContribution: 42.75,
    payableAmount: 52.25,
    price: 95,
    totalAmount: 95,
    status: "confirmed",
    source: "self",
    billingMonth: "2026-05",
    paymentStatus: "pending",
    verificationQrText: "canteen://serve?token=TOK-6403",
    menuItems: weeklyMenu.Tuesday.lunch
  }
];

export const seedReviews = [
  { orderId: "ORD-SEEDED-1", rating: 4, comment: "Lunch quality was good and service was quick.", createdBy: "TSC1001" }
];
