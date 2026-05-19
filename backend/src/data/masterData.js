import { ROLES } from "../config/constants.js";

export const employeeRegistry = [
  { employeeId: "TSC1001", name: "Aarav Mehta", department: "Operations", phone: "9876543210", role: ROLES.employee },
  { employeeId: "TSC1002", name: "Neha Sharma", department: "Finance", phone: "9876501234", role: ROLES.employee },
  { employeeId: "TSC1003", name: "Rahul Verma", department: "HR", phone: "9811100011", role: ROLES.hr },
  { employeeId: "TSC1004", name: "Pooja Singh", department: "Production", phone: "9898989898", role: ROLES.employee },
  { employeeId: "TSC1005", name: "Karan Patel", department: "Maintenance", phone: "9700001122", role: ROLES.employee }
];

export const visitorRegistry = [
  { visitorId: "VIS2001", name: "Vendor Visit - Priya Nair", phone: "9000011111" },
  { visitorId: "VIS2002", name: "Consultant - Rakesh Jain", phone: "9000022222" },
  { visitorId: "VIS2003", name: "Audit Guest - Sneha Roy", phone: "9000033333" }
];

export const staffAccounts = [
  { username: "canteen.staff", password: "staff123", name: "Canteen Control Desk", role: ROLES.staff },
  { username: "hr.manager", password: "hr123", name: "HR Manager", role: ROLES.hr, employeeId: "TSC1003", department: "HR", phone: "9811100011" }
];
