import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

export const Review = sequelize.define("Review", {
  id: {
    type:          DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey:    true
  },
  orderId: {
    type:      DataTypes.STRING(40),
    allowNull: false
  },
  rating: {
    type:      DataTypes.INTEGER,
    allowNull: false
  },
  comment: {
    type:      DataTypes.TEXT,
    allowNull: false
  },
  createdBy: {
    type:      DataTypes.STRING(30),
    allowNull: false
  },
  hrResponse: {
    type:      DataTypes.TEXT,
    allowNull: true
  },
  hrRespondedAt: {
    type:      DataTypes.STRING(30),
    allowNull: true
  }
}, {
  tableName:  "Reviews",
  timestamps: true,
  indexes: [{ fields: ["orderId"] }]
});
