import { sequelize } from '../config/database.js';

async function run() {
  try {
    await sequelize.query("ALTER TABLE Orders ADD COLUMN paidAmount DECIMAL(10,2) NOT NULL DEFAULT 0");
    console.log("Added paidAmount");
  } catch (e) {
    console.log(e.message);
  }
  
  try {
    await sequelize.query("ALTER TABLE Orders ADD COLUMN pendingAmount DECIMAL(10,2) NOT NULL DEFAULT 0");
    console.log("Added pendingAmount");
  } catch (e) {
    console.log(e.message);
  }
  
  try {
    await sequelize.query("ALTER TABLE Orders MODIFY COLUMN paymentStatus ENUM('pending', 'paid', 'due', 'completed') DEFAULT 'pending'");
    console.log("Altered paymentStatus enum");
  } catch (e) {
    console.log(e.message);
  }
  
  process.exit(0);
}

run();
