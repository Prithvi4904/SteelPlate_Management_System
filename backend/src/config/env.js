import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 4000),
  db: {
    host:     process.env.DB_HOST     || "localhost",
    port:     Number(process.env.DB_PORT || 3306),
    name:     process.env.DB_NAME     || "tata_steel_canteen",
    user:     process.env.DB_USER     || "root",
    password: process.env.DB_PASSWORD || ""
  },
  jwtSecret:    process.env.JWT_SECRET    || "change-me-in-production",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "12h",
  autoSeedDemo: process.env.AUTO_SEED_DEMO !== "false"
};
