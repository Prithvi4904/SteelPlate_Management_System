import { connectDatabase } from "../config/database.js";
import { seedDatabaseIfEmpty } from "../services/bootstrapService.js";

try {
  await connectDatabase();
  await seedDatabaseIfEmpty();
  process.exit(0);
} catch (error) {
  console.error("Seeding failed:", error.message);
  process.exit(1);
}
