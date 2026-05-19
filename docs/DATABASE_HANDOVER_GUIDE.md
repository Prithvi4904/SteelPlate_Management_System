# 🗄️ Database Architecture & Handover Guide

This document is designed to help you explain the database structure and deployment process of the **SteelPlate Canteen Management System** during your project handover.

---

## 🏗️ 1. Architecture: The "Code-First" Approach
When the client asks **"Where are the SQL scripts?"**, you should explain that the project uses a **Code-First Architecture** via **Sequelize ORM**.

### What to say:
> *"The project is built using a modern 'Code-First' methodology. Instead of manual SQL files, the database schema is defined directly in JavaScript. This ensures that the code and the database are always in sync, making the system easier to maintain and migrate across different servers."*

### Where the "Scripts" live:
The **Blueprints** (Table Definitions) are located in:
`backend/src/models/`
- **User.js**: Defines employees, visitors, and admins.
- **Order.js**: Defines tokens, meal types, and pricing.
- **SystemSettings.js**: Defines the weekly menu and role-based pricing.
- **Review.js**: Defines user feedback and ratings.

---

## 🚀 2. Deployment: How to set up the Database
The client doesn't need to manually run `CREATE TABLE` commands. The code does it for them.

### Step-by-Step Initialization:
1. **Configure Environment**: Update the `backend/.env` file with the client's MySQL credentials (`DB_USER`, `DB_PASS`, `DB_NAME`).
2. **Schema Migration**: Run `node migrateSchema.js`. This script reads the JavaScript Models and automatically builds the tables in the MySQL database.
3. **Seeding Data**: Run `npm run seed`. This populates the database with the initial menu, settings, and required demo users.

---

## 🛠️ 3. How to provide a raw `.sql` file (if requested)
If the client insists on a traditional `.sql` dump from **MySQL Workbench**, follow these steps:

1. Connect to the live database in **MySQL Workbench**.
2. Go to **Server > Data Export**.
3. Select your database (e.g., `canteen_db`).
4. Select **"Export to Self-Contained File"**.
5. Check **"Include Create Schema"**.
6. Click **"Start Export"**.
7. Hand over the resulting `.sql` file as a backup.

---

## ❓ 4. Frequently Asked Questions (Cheat Sheet)

| Question | Your Answer |
| :--- | :--- |
| **How do I change a table structure?** | Modify the corresponding file in `src/models/` and run `node migrateSchema.js`. Sequelize will handle the `ALTER TABLE` command automatically. |
| **Is the database secure?** | Yes. All queries use parameterized inputs (prepared statements) via Sequelize, which protects the system from **SQL Injection** attacks. |
| **Where are the relationships defined?** | They are defined in `backend/src/models/index.js`. This is where we link Users to Orders and Reviews. |
| **How do I backup the data?** | Standard MySQL backup tools (like `mysqldump` or Workbench Export) work perfectly, as it is a standard MySQL database. |

---

## 📜 5. Key File Reference
- **`backend/src/config/database.js`**: The connection hub between Node.js and MySQL.
- **`backend/migrateSchema.js`**: The "Go-Live" script that builds the database.
- **`backend/src/models/`**: The heart of your data structure.

---

**Delivery Tip:** Focus on the automation. Clients love to hear that the system is "self-healing" and can rebuild its own database structure just by running a single command.
