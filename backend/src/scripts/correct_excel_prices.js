import { Order } from "../models/Order.js";
import { getSystemSettings } from "../services/settingsService.js";
import { MEAL_CONFIG } from "../config/constants.js";
import { sequelize } from "../config/database.js";

async function run() {
  try {
    await sequelize.authenticate();
    console.log("Database connected successfully.");

    const settings = await getSystemSettings();
    const rolePricing = settings.rolePricing || {};

    // Fetch all orders uploaded from Excel
    const excelOrders = await Order.findAll({
      where: {
        source: "EXCEL"
      }
    });

    console.log(`Found ${excelOrders.length} EXCEL orders to inspect and correct.`);
    let updatedCount = 0;

    for (const order of excelOrders) {
      const isGuest = !order.requesterCategory || 
                      order.requesterCategory === "Special Guest (Offline)" || 
                      order.requesterId.toUpperCase().includes("GUEST");

      let price = 0;
      let contributionRate = 0;

      if (isGuest) {
        // Special guest offline orders are 100% subsidized (free to guest)
        price = MEAL_CONFIG[order.mealType]?.price || 0;
        contributionRate = 1.0;
      } else {
        // Normal employees follow role pricing
        const pricingData = rolePricing[order.requesterCategory] || rolePricing["Vendor Employee"];
        if (pricingData) {
          price = pricingData[order.mealType] || MEAL_CONFIG[order.mealType]?.price || 0;
          contributionRate = pricingData.subsidy !== undefined ? pricingData.subsidy : 0;
        } else {
          price = MEAL_CONFIG[order.mealType]?.price || 0;
          contributionRate = 0;
        }
      }

      const originalPrice = price * order.quantity;
      const companyContribution = Number((originalPrice * contributionRate).toFixed(2));
      const payableAmount = Number((originalPrice - companyContribution).toFixed(2));

      // Check if values have changed before writing to avoid unnecessary updates
      const hasChanged = 
        parseFloat(order.price) !== price ||
        parseFloat(order.originalPrice) !== originalPrice ||
        parseFloat(order.companyContribution) !== companyContribution ||
        parseFloat(order.payableAmount) !== payableAmount ||
        parseFloat(order.totalAmount) !== originalPrice;

      if (hasChanged) {
        console.log(`Updating Order ${order.tokenNumber} (Category: ${order.requesterCategory}, Meal: ${order.mealType}):`);
        console.log(`  Old: price=${order.price}, originalPrice=${order.originalPrice}, companyContrib=${order.companyContribution}, payable=${order.payableAmount}`);
        console.log(`  New: price=${price}, originalPrice=${originalPrice}, companyContrib=${companyContribution}, payable=${payableAmount}`);

        order.price = price;
        order.originalPrice = originalPrice;
        order.companyContribution = companyContribution;
        order.payableAmount = payableAmount;
        order.totalAmount = originalPrice;

        if (order.paymentStatus === "paid" || order.paymentStatus === "completed") {
          order.paidAmount = payableAmount;
          order.pendingAmount = 0;
        } else {
          order.paidAmount = 0;
          order.pendingAmount = payableAmount;
        }

        await order.save();
        updatedCount++;
      }
    }

    console.log(`Correction complete. Recalculated and updated ${updatedCount} orders.`);
  } catch (error) {
    console.error("Error running pricing correction script:", error);
  } finally {
    await sequelize.close();
  }
}

run();
