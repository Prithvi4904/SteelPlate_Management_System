import { seedOrders, seedReviews, seedUsers } from "../data/seedData.js";
import { Order, Review, SystemSettings, User } from "../models/index.js";
import { MEAL_CONFIG } from "../config/constants.js";
import { weeklyMenu } from "../data/menuData.js";

export async function seedDatabaseIfEmpty() {
  const userCount = await User.count();

  if (userCount > 0) {
    return;
  }

  const users = await seedUsers();
  const insertedUsers = await User.bulkCreate(users);
  await SystemSettings.create({ key: "default", mealConfig: MEAL_CONFIG, weeklyMenu });
  await Order.bulkCreate(seedOrders);

  const firstEmployee = insertedUsers.find((user) => user.employeeId === "TSC1001");
  await Review.bulkCreate(
    seedReviews.map((review) => ({
      ...review,
      createdBy: firstEmployee?.employeeId || review.createdBy
    }))
  );

  console.log("Seeded demo users, orders, and reviews.");
}

export async function runMaintenancePatches() {
  try {
    // Find all bulk orders that were saved with wrong subsidy (e.g. 45% instead of 100%)
    const bulkOrders = await Order.findAll({ where: { source: "bulk" } });
    let fixed = 0;
    for (const order of bulkOrders) {
      if (parseFloat(order.payableAmount) !== 0) {
        order.companyContribution = order.originalPrice;
        order.payableAmount = 0;
        order.paymentStatus = "paid";
        order.paymentMethod = "company_subsidy";
        await order.save();
        fixed++;
      }
    }
    if (fixed > 0) {
      console.log(`[Patch] Fixed financial records for ${fixed} bulk orders (100% subsidy applied).`);
    }
  } catch (error) {
    console.error("[Patch] Maintenance failed:", error.message);
  }
}

