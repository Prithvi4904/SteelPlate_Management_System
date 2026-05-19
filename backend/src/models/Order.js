import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";
import { EMPLOYEE_CATEGORIES, ROLES } from "../config/constants.js";

export const Order = sequelize.define("Order", {
  id: {
    type:          DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey:    true
  },
  tokenNumber: {
    type:      DataTypes.STRING(40),
    allowNull: false,
    unique:    true
  },
  date: {
    type:      DataTypes.DATEONLY,
    allowNull: false
  },
  mealType: {
    type:      DataTypes.ENUM("breakfast", "lunch", "snacks"),
    allowNull: false
  },
  mealLabel: {
    type:      DataTypes.STRING(40),
    allowNull: false
  },
  dayName: {
    type:      DataTypes.STRING(20),
    allowNull: false
  },
  userRole: {
    type:      DataTypes.ENUM(...Object.values(ROLES)),
    allowNull: false
  },
  requesterId: {
    type:      DataTypes.STRING(30),
    allowNull: false
  },
  requesterName: {
    type:      DataTypes.STRING(120),
    allowNull: false
  },
  requesterCategory: {
    type:      DataTypes.STRING(40),
    allowNull: true
  },
  requesterDesignation: {
    type:      DataTypes.STRING(120),
    allowNull: true
  },
  department: {
    type:      DataTypes.STRING(80),
    allowNull: true
  },
  quantity: {
    type:      DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1
  },
  originalPrice: {
    type:      DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  companyContribution: {
    type:      DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0
  },
  payableAmount: {
    type:      DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  price: {
    type:      DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  totalAmount: {
    type:      DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  status: {
    type:         DataTypes.STRING(20),
    defaultValue: "confirmed"
  },
  source: {
    type:         DataTypes.STRING(20),
    defaultValue: "self"
  },
  billingMonth: {
    type:      DataTypes.STRING(7),   // "2026-04"
    allowNull: false
  },
  paidAmount: {
    type:      DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0
  },
  pendingAmount: {
    type:      DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0
  },
  paymentStatus: {
    type:         DataTypes.ENUM("pending", "paid", "due", "completed", "pending_excel"),
    defaultValue: "pending"
  },
  paymentMethod: {
    type:      DataTypes.STRING(40),
    allowNull: true
  },
  paymentQrText: {
    type:      DataTypes.TEXT,
    allowNull: true
  },
  paymentReference: {
    type:      DataTypes.STRING(60),
    allowNull: true
  },
  paidAt: {
    type:      DataTypes.STRING(30),
    allowNull: true
  },
  verificationQrText: {
    type:      DataTypes.TEXT,
    allowNull: true
  },
  menuItems: {
    type:         DataTypes.JSON,   // array of strings → stored as JSON
    allowNull:    true,
    defaultValue: []
  },
  guestDetails: {
    type:         DataTypes.JSON,   // { note, isGuestHospitality } → stored as JSON
    allowNull:    true,
    defaultValue: null
  },
  servedAt: {
    type:      DataTypes.STRING(30),
    allowNull: true
  },
  externalOrderId: {
    type:      DataTypes.STRING(60),
    allowNull: true,  
    unique:    true
  },
  reason: {
    type:      DataTypes.STRING(255),
    allowNull: true
  }
}, {
  tableName:  "Orders",
  timestamps: true,
  indexes: [
    { fields: ["date"] },
    { fields: ["billingMonth"] }
  ]
});
