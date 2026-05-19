# Client Handover & Installation Guide
## Tata Steel Canteen Management System (SteelPlate)

This document provides all necessary information for IT administrators to install, configure, and maintain the SteelPlate application in a production environment.

---

## 1. System Dependencies
The application is built on a modern JavaScript stack. Ensure the following are installed on the host server:

*   **Node.js**: version 18.x or higher (Long Term Support recommended).
*   **npm**: version 9.x or higher.
*   **MySQL Server**: version 8.0 or higher.
*   **Process Manager (Optional but Recommended)**: [PM2](https://pm2.keymetrics.io/) to keep the backend running in the background.

---

## 2. Database Configuration
The system uses a relational MySQL database managed via Sequelize ORM.

### Preparation:
1.  Create a new database (e.g., `tata_steel_canteen`).
2.  **CRITICAL**: Ensure the database uses `utf8mb4` character set and `utf8mb4_unicode_ci` collation to support all characters.
    ```sql
    CREATE DATABASE tata_steel_canteen 
    CHARACTER SET utf8mb4 
    COLLATE utf8mb4_unicode_ci;
    ```
3.  The system is configured to **auto-sync**. On the first run, it will automatically create all tables (Users, Orders, Reviews, SystemSettings).

### Important Columns for Audit:
*   **deletedAt**: This column in the `Users` table handles soft deletes. **NEVER** delete rows from the `Users` table manually; the system uses this for tracking registration and removal dates for HR audits.

---

## 3. Environment Setup (`.env`)
Create a `.env` file in the `backend/` directory with the following variables:

```env
PORT=4000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=tata_steel_canteen
DB_USER=root
DB_PASSWORD=your_secure_password
JWT_SECRET=generate_a_long_random_string_here
JWT_EXPIRES_IN=12h
AUTO_SEED_DEMO=false
```

---

## 4. Installation Steps

### Backend Setup:
1. Navigate to the `backend` folder.
2. Run `npm install` to install dependencies.
3. Start the server: `npm run dev` (for testing) or `pm2 start src/index.js --name canteen-api` (for production).

### Frontend Setup:
1. Navigate to the `frontend` folder.
2. Run `npm install`.
3. Build the production bundle: `npm run build`.
4. Deploy the contents of the `dist/` folder to your web server (Nginx, Apache, or IIS).

---

## 5. Key Operational Rules for Client
IT administrators and HR managers should be aware of these built-in system rules:

### A. The 90-Minute Cancellation Rule
*   **Employees/Visitors** can only cancel an order if the current time is at least **90 minutes before** the meal's start time.
*   **HR Administrators** are exempt from this rule and can cancel any order at any time for emergency overrides.

### B. Identity Management (HR Only)
*   **Employee IDs** must be unique.
*   If an ID was previously used and removed, the system will prevent it from being reused to maintain the integrity of the audit trail.

### C. Visitor "Pay-on-Verify"
*   Visitor payments are automatically marked as "Paid" when the canteen staff scans their token. This assumes collection of payment via the displayed UPI QR code.

### D. Automated "Not Taken" Status
*   If a meal is not scanned/served by the end of its scheduled time, the status automatically changes to **`not_taken`**. These orders are still billed to the employee/department as the food was prepared.

---

## 6. Maintenance & Backups
*   **Backups**: Schedule a daily `mysqldump` of the database.
*   **Logs**: Backend logs can be checked via `pm2 logs` or in the terminal.
*   **Reporting**: HR reports generate a snapshot of the database. It is recommended to download and archive these monthly for long-term records.
