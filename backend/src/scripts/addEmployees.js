import { connectDatabase } from "../config/database.js";
import { User } from "../models/User.js";
import { EMPLOYEE_CATEGORIES, ROLES } from "../config/constants.js";

async function addEmployees() {
  await connectDatabase();
  
  const usersToAdd = [
    { employeeId: "TSC1009", name: "Richa Pandey", department: "Management", phone: "9822200011", role: ROLES.employee, employeeCategory: EMPLOYEE_CATEGORIES.officer, designation: "Management Head" },
    { employeeId: "TSC1010", name: "Arup Dutta", department: "IT", phone: "9822200022", role: ROLES.employee, employeeCategory: EMPLOYEE_CATEGORIES.officer, designation: "IT Head" },
    { employeeId: "TSC1011", name: "Saroj Bisoi", department: "IT", phone: "9822200033", role: ROLES.employee, employeeCategory: EMPLOYEE_CATEGORIES.officer, designation: "IT Head" }
  ];

  for (const userData of usersToAdd) {
    const [user, created] = await User.findOrCreate({
      where: { employeeId: userData.employeeId },
      defaults: userData
    });
    
    if (created) {
      console.log(`Created employee: ${userData.name} (${userData.designation})`);
    } else {
      await user.update(userData);
      console.log(`Updated employee: ${userData.name} (${userData.designation})`);
    }
  }
  
  console.log("Employee update complete.");
  process.exit(0);
}

addEmployees().catch(err => {
  console.error(err);
  process.exit(1);
});
