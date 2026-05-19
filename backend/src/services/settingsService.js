import { MEAL_CONFIG } from "../config/constants.js";
import { weeklyMenu as defaultWeeklyMenu } from "../data/menuData.js";
import { SystemSettings } from "../models/index.js";

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export async function getSystemSettings() {
  let settings = await SystemSettings.findOne({
    where: { key: "default" },
    raw: true
  });

  if (!settings) {
    const created = await SystemSettings.create({
      key: "default",
      mealConfig: clone(MEAL_CONFIG),
      rolePricing: {
        "Officer":           { breakfast: 40,  lunch: 90,  snacks: 30, subsidy: 0.45 },
        "Non-Officer":       { breakfast: 55,  lunch: 100, snacks: 45, subsidy: 0.33 },
        "Vendor Employee":   { breakfast: 65,  lunch: 114, snacks: 53, subsidy: 0.10 },
        "Vendor Employee":   { breakfast: 65,  lunch: 114, snacks: 53, subsidy: 0.10 },
        "visitor":           { breakfast: 0,   lunch: 0,   snacks: 0,  subsidy: 1.0 }
      },
      weeklyMenu: clone(defaultWeeklyMenu)
    });
    settings = created.get({ plain: true });
  } else if (!settings.rolePricing || settings.rolePricing.visitor.subsidy < 1.0) {
    // Force migration/update to 100% visitor subsidy
    const updated = await SystemSettings.update({
      rolePricing: {
        "Officer":           { breakfast: 40,  lunch: 90,  snacks: 30, subsidy: 0.45 },
        "Non-Officer":       { breakfast: 55,  lunch: 100, snacks: 45, subsidy: 0.33 },
        "Vendor Employee":   { breakfast: 65,  lunch: 114, snacks: 53, subsidy: 0.10 },
        "visitor":           { breakfast: 0,   lunch: 0,   snacks: 0,  subsidy: 1.0 }
      }
    }, { where: { key: "default" } });
    settings = await SystemSettings.findOne({ where: { key: "default" }, raw: true });
  }

  return settings;
}

export async function getMealConfigFromSettings() {
  const settings = await getSystemSettings();
  return settings.mealConfig;
}

export async function updateMealConfig(mealConfig) {
  await SystemSettings.update(
    { mealConfig },
    { where: { key: "default" } }
  );
  return getSystemSettings();
}

export async function updateWeeklyMenu(weeklyMenu) {
  await SystemSettings.update(
    { weeklyMenu },
    { where: { key: "default" } }
  );
  return getSystemSettings();
}

export async function updateRolePricing(rolePricing) {
  await SystemSettings.update(
    { rolePricing },
    { where: { key: "default" } }
  );
  return getSystemSettings();
}
