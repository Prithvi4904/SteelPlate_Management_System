import { Sequelize } from "sequelize";
import { env } from "./env.js";

export const sequelize = new Sequelize(env.db.name, env.db.user, env.db.password, {
  host:    env.db.host,
  port:    env.db.port,
  dialect: "mysql",
  logging: false,
  define: {
    charset:   "utf8mb4",
    collate:   "utf8mb4_unicode_ci",
    timestamps: true
  }
});

export async function connectDatabase() {
  await sequelize.authenticate();
  
  // Create tables if they don't exist
  await sequelize.sync();

  // Manually add hrResponse column if it's missing to avoid 'Too many keys' error with alter:true
  try {
    // Try standard MySQL ADD COLUMN. If it fails because column exists, it's fine.
    await sequelize.query("ALTER TABLE Reviews ADD hrResponse TEXT;");
  } catch (err) {}

  try {
    await sequelize.query("ALTER TABLE Users ADD deletedAt DATETIME;");
  } catch (err) {}

  try {
    await sequelize.query("ALTER TABLE Reviews ADD hrRespondedAt VARCHAR(30);");
  } catch (err) {
    // 1060 is "Duplicate column name", which means it's already there
    if (err.parent?.errno === 1060 || err.original?.errno === 1060) {
      console.log("Database: review response columns already exist.");
    } else {
      console.error("Database migration warning:", err.message);
    }
  }

  // Ensure Order table has all required columns for special/bulk orders
  const orderColumns = [
    "ALTER TABLE Orders ADD source VARCHAR(20) DEFAULT 'self';",
    "ALTER TABLE Orders ADD requesterName VARCHAR(120);",
    "ALTER TABLE Orders MODIFY COLUMN dayName VARCHAR(20);",
    "ALTER TABLE Orders ADD originalPrice DECIMAL(10, 2);",
    "ALTER TABLE Orders ADD companyContribution DECIMAL(10, 2) DEFAULT 0;",
    "ALTER TABLE Orders ADD payableAmount DECIMAL(10, 2);",
    "ALTER TABLE Orders ADD billingMonth VARCHAR(7);",
    "ALTER TABLE Orders ADD requesterCategory VARCHAR(40);",
    "ALTER TABLE Orders ADD requesterDesignation VARCHAR(120);",
    "ALTER TABLE Orders ADD department VARCHAR(80);"
  ];

  for (const query of orderColumns) {
    try {
      await sequelize.query(query);
    } catch (err) {
      // Ignore duplicate column errors
    }
  }

  console.log(`MySQL connected: ${env.db.name} @ ${env.db.host}:${env.db.port}`);
}
