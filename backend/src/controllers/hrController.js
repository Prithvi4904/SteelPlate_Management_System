import XLSX from "xlsx";
import fs from "fs";
import { Order } from "../models/Order.js";
import { User } from "../models/User.js";
import { sequelize } from "../config/database.js";
import { Op } from "sequelize";
import { getSystemSettings } from "../services/settingsService.js";
import { MEAL_CONFIG, ROLES, COMPANY_CONTRIBUTION_RATES } from "../config/constants.js";

export const uploadOfflineOrders = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  const filePath = req.file.path;
  const transaction = await sequelize.transaction();

  try {
    const workbook = XLSX.readFile(filePath, { cellDates: true });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet);

    if (data.length === 0) {
      throw new Error("Excel file is empty");
    }

    // --- PRE-VALIDATION: Check for internal duplicates in the Excel sheet ---
    const internalKeys = new Set();
    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      const { OrderID, EmployeeID } = row;
      const rowNum = i + 2;

      if (!OrderID || !EmployeeID) continue;

      const mealTypes = [];
      if (Number(row.Lunch) > 0) mealTypes.push('lunch');
      if (Number(row.Snacks) > 0) mealTypes.push('snacks');
      if (Number(row.Breakfast) > 0) mealTypes.push('breakfast');

      for (const m of mealTypes) {
        const key = `${OrderID}-${EmployeeID}-${m}`;
        if (internalKeys.has(key)) {
          throw new Error(`Duplicate entry found in Excel at row ${rowNum}: [Order:${OrderID}, ID:${EmployeeID}, Meal:${m}]. Please clear duplicates and re-upload.`);
        }
        internalKeys.add(key);
      }
    }
    // -----------------------------------------------------------------------

    const results = {
      totalRows: data.length,
      success: 0,
      skipped: 0,
      errors: [],
    };

    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      const rowNum = i + 2;

      try {
        const { OrderID, Date: rowDate, EmployeeID, Reason } = row;
        const approvedBy = row["Approved By"] || "N/A";

        if (!OrderID || !rowDate || !EmployeeID) {
          throw new Error(`Missing required fields (OrderID, Date, or EmployeeID)`);
        }

        // 1. Validate User
        const user = await User.findOne({ where: { employeeId: EmployeeID.toString() } });
        if (!user && !EmployeeID.toString().toUpperCase().includes("GUEST")) {
          throw new Error(`User ${EmployeeID} not found in database`);
        }

        // 2. Identify Meals in this row
        const mealsToCreate = [];
        if (Number(row.Lunch) > 0) mealsToCreate.push({ type: 'lunch', qty: Number(row.Lunch) });
        if (Number(row.Snacks) > 0) mealsToCreate.push({ type: 'snacks', qty: Number(row.Snacks) });
        if (Number(row.Breakfast) > 0) mealsToCreate.push({ type: 'breakfast', qty: Number(row.Breakfast) });

        if (mealsToCreate.length === 0) {
          results.skipped++;
          continue;
        }

        // 3. Handle Date
        let jsDate = rowDate instanceof Date ? rowDate : new Date(String(rowDate).replace(/[\s\/]/g, '-'));
        if (isNaN(jsDate.getTime())) {
          throw new Error(`Invalid date format '${rowDate}'`);
        }

        const yyyy = jsDate.getFullYear();
        const mm = String(jsDate.getMonth() + 1).padStart(2, '0');
        const dd = String(jsDate.getDate()).padStart(2, '0');
        const orderDate = `${yyyy}-${mm}-${dd}`;

        const isGuest = !user || EmployeeID.toString().toUpperCase().includes("GUEST");
        const requesterCategory = isGuest ? "All Company Beared Cost and Orders" : (user.employeeCategory || user.role);

        for (const meal of mealsToCreate) {
          const mealKey = meal.type;
          const config = MEAL_CONFIG[mealKey];

          // Unique key for duplicate prevention
          const uniqueExternalId = `${OrderID}-${EmployeeID}-${mealKey}`;

          const existingOrder = await Order.findOne({ where: { externalOrderId: uniqueExternalId }, transaction });
          if (existingOrder) {
            throw new Error(`Entry at row ${rowNum} already exists in the system database (OrderID: ${OrderID}). Entire upload blocked to prevent duplicates.`);
          }

          // 4. Financial Calculation
          const settings = await getSystemSettings();
          const rolePricing = settings.rolePricing;
          const pricingData = rolePricing?.[requesterCategory] || rolePricing?.["Vendor Employee"];

          const price = isGuest ? config.price : (pricingData?.[mealKey] || config.price);
          let contributionRate = 1.0; // Default for Guests (Special Orders)

          if (!isGuest) {
            contributionRate = pricingData?.subsidy || 0;
          }

          const originalPrice = price * meal.qty;
          const companyContribution = Number((originalPrice * contributionRate).toFixed(2));
          const payableAmount = Number((originalPrice - companyContribution).toFixed(2));

          const orderData = {
            // Include EmployeeID in token to ensure uniqueness across shared OrderIDs
            tokenNumber: `OFF-${OrderID}-${EmployeeID.toString().slice(-4)}-${mealKey.charAt(0).toUpperCase()}`,
            externalOrderId: uniqueExternalId,
            date: orderDate,
            mealType: mealKey,
            mealLabel: config.label,
            dayName: jsDate.toLocaleDateString("en-US", { weekday: "long" }),
            userRole: isGuest ? ROLES.visitor : user.role,
            UserId: isGuest ? null : user.id,
            requesterId: EmployeeID.toString(),
            requesterName: isGuest ? (row.Name || "Special Guest") : user.name,
            requesterCategory: requesterCategory,
            requesterDesignation: isGuest ? (row.Designation || "Guest") : user.designation,
            department: isGuest ? "Hospitality" : user.department,
            quantity: meal.qty,
            originalPrice,
            companyContribution,
            payableAmount,
            price,
            totalAmount: originalPrice,
            status: "confirmed",
            source: "EXCEL",
            billingMonth: orderDate.substring(0, 7),
            reason: `${Reason || "Offline Recovery"} | Approved by: ${approvedBy} | Uploaded by: ${req.user?.name || "HR System"}`,
            paymentStatus: isGuest ? (payableAmount > 0 ? "pending" : "paid") : "pending_excel",
            pendingAmount: payableAmount,
            paidAmount: 0
          };

          await Order.create(orderData, { transaction });
          results.success++;
        }
      } catch (rowError) {
        results.errors.push(`Row ${rowNum}: ${rowError.message}`);
      }
    }

    // Even if there are errors, we return the results so the user can see which rows failed
    await transaction.commit();
    res.json({ message: results.success > 0 ? "Upload processed" : "Upload failed", results });
  } catch (error) {
    if (transaction) await transaction.rollback();
    res.status(500).json({ error: "Upload failed", details: error.message });
  } finally {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
};

export const getUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      paranoid: false, // Include soft-deleted users to show removal date
      order: [['createdAt', 'DESC']]
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch users", details: error.message });
  }
};

export const addUser = async (req, res) => {
  try {
    const { name, role, employeeCategory, designation, employeeId, visitorId, phone, department } = req.body;

    if (!name || !role || !phone) {
      return res.status(400).json({ error: "Name, Role, and Phone are required." });
    }

    const targetId = role === 'employee' ? employeeId : visitorId;
    if (!targetId) {
      return res.status(400).json({ error: `${role === 'employee' ? 'Employee' : 'Visitor'} ID is required.` });
    }

    // Comprehensive Uniqueness Check: Ensure the ID doesn't exist in EITHER field
    // We check paranoid: false because even "removed" users occupy that ID space
    const existing = await User.findOne({
      where: {
        [Op.or]: [
          { employeeId: targetId },
          { visitorId: targetId }
        ]
      },
      paranoid: false
    });

    if (existing) {
      const status = existing.deletedAt ? " (previously removed)" : "";
      return res.status(400).json({ error: `Identity ID '${targetId}' already exists in the system${status}.` });
    }

    const newUser = await User.create({
      name,
      role,
      employeeCategory,
      designation,
      employeeId: role === 'employee' ? employeeId : null,
      visitorId: role === 'visitor' ? visitorId : null,
      phone,
      department,
      status: 'active'
    });

    res.status(201).json(newUser);
  } catch (error) {
    res.status(500).json({ error: "Failed to add user", details: error.message });
  }
};

export const removeUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    await user.destroy();
    res.json({ message: "User removed successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to remove user", details: error.message });
  }
};

