import { sequelize } from "./src/config/database.js";
import { SystemSettings } from "./src/models/SystemSettings.js";

async function migrate() {
  try {
    console.log("Checking database structure...");
    // This will add any missing columns to existing tables
    await sequelize.sync({ alter: true });
    console.log("SUCCESS: Database schema updated. 'rolePricing' column is now active.");
    process.exit(0);
  } catch (error) {
    console.error("MIGRATION FAILED:", error);
    process.exit(1);
  }
}

migrate();
