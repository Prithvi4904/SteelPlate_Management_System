import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

export const SystemSettings = sequelize.define("SystemSettings", {
  id: {
    type:          DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey:    true
  },
  key: {
    type:         DataTypes.STRING(40),
    allowNull:    false,
    unique:       true,
    defaultValue: "default"
  },
  // mealConfig: { breakfast: {...}, lunch: {...}, snacks: {...} }
  mealConfig: {
    type:      DataTypes.JSON,
    allowNull: false
  },
  // rolePricing: { "Officer": { breakfast: 40, lunch: 90, snacks: 30, subsidy: 0.45 }, ... }
  rolePricing: {
    type:      DataTypes.JSON,
    allowNull: true
  },
  // weeklyMenu: { Monday: { breakfast: [...], lunch: [...], snacks: [...] }, ... }
  weeklyMenu: {
    type:      DataTypes.JSON,
    allowNull: false
  }
}, {
  tableName:  "SystemSettings",
  timestamps: true
});
