import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";
import { EMPLOYEE_CATEGORIES, ROLES, USER_STATUS } from "../config/constants.js";

export const User = sequelize.define("User", {
  id: {
    type:          DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey:    true
  },
  name: {
    type:      DataTypes.STRING(120),
    allowNull: false
  },
  role: {
    type:      DataTypes.ENUM(...Object.values(ROLES)),
    allowNull: false
  },
  employeeCategory: {
    type:      DataTypes.ENUM(...Object.values(EMPLOYEE_CATEGORIES)),
    allowNull: true
  },
  designation: {
    type:      DataTypes.STRING(120),
    allowNull: true
  },
  status: {
    type:         DataTypes.ENUM(...Object.values(USER_STATUS)),
    defaultValue: USER_STATUS.active
  },
  employeeId: {
    type:      DataTypes.STRING(20),
    allowNull: true,
    unique:    true
  },
  visitorId: {
    type:      DataTypes.STRING(20),
    allowNull: true,
    unique:    true
  },
  username: {
    type:      DataTypes.STRING(60),
    allowNull: true,
    unique:    true
  },
  department: {
    type:      DataTypes.STRING(80),
    allowNull: true
  },
  phone: {
    type:      DataTypes.STRING(20),
    allowNull: false
  },
  passwordHash: {
    type:      DataTypes.STRING(100),
    allowNull: true
  },
  canPlaceSelfOrders: {
    type:         DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName:  "Users",
  timestamps: true,
  paranoid:   true
});
