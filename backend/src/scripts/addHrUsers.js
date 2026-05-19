import bcrypt from "bcryptjs";
import { connectDatabase } from "../config/database.js";
import { User } from "../models/User.js";
import { EMPLOYEE_CATEGORIES, ROLES } from "../config/constants.js";

async function addUsers() {
  await connectDatabase();
  
  const usersToAdd = [
    { employeeId: "TSC1006", name: "Riddhi Dwivedi", department: "HR", phone: "9811100022", role: ROLES.hr, employeeCategory: EMPLOYEE_CATEGORIES.officer, designation: "Assistant HR", username: "riddhi.hr", passwordHash: await bcrypt.hash("hr123", 10) },
    { employeeId: "TSC1007", name: "Sangita Singh", department: "HR", phone: "9811100033", role: ROLES.hr, employeeCategory: EMPLOYEE_CATEGORIES.officer, designation: "Senior HR", username: "sangita.hr", passwordHash: await bcrypt.hash("hr123", 10) },
    { employeeId: "TSC1008", name: "Rajesh Tripathy", department: "HR", phone: "9811100044", role: ROLES.hr, employeeCategory: EMPLOYEE_CATEGORIES.officer, designation: "HR Manager", username: "rajesh.hr", passwordHash: await bcrypt.hash("hr123", 10) }
  ];

  for (const userData of usersToAdd) {
    const [user, created] = await User.findOrCreate({
      where: { employeeId: userData.employeeId },
      defaults: userData
    });
    
    if (created) {
      console.log(`Created user: ${userData.name} (${userData.username})`);
    } else {
      // Update if already exists
      await user.update(userData);
      console.log(`Updated user: ${userData.name} (${userData.username})`);
    }
  }
  
  console.log("HR Users update complete.");
  process.exit(0);
}

addUsers().catch(err => {
  console.error(err);
  process.exit(1);
});
