// Final system check and efficiency audit update
import cors from "cors";
import express from "express";
import { connectDatabase } from "./config/database.js";
import "./models/index.js";
import { env } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middleware/errorMiddleware.js";
import { securityHeaders, simpleRateLimit } from "./middleware/securityMiddleware.js";
import authRoutes from "./routes/authRoutes.js";
import hrRoutes from "./routes/hrRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import { seedDatabaseIfEmpty, runMaintenancePatches } from "./services/bootstrapService.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use(securityHeaders);
app.use(simpleRateLimit());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "canteen-backend" });
});

app.use("/public", express.static("public"));

app.use("/api/auth", authRoutes);
app.use("/api/hr", hrRoutes);
app.use("/api", bookingRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

async function startServer() {
  await connectDatabase();
  await runMaintenancePatches();

  if (env.autoSeedDemo) {
    await seedDatabaseIfEmpty();
  }

  app.listen(env.port, () => {
    console.log(`Canteen backend running on http://localhost:${env.port}`);
  });
}

startServer().catch((error) => {
  console.error("Server startup failed:", error.message);
  process.exit(1);
});
