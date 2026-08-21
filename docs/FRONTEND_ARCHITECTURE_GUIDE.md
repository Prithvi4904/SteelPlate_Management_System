# Frontend Logic & Architecture Guide
## SteelPlate Canteen Management System

This document explains the purpose and logic of every file in the frontend directory. It is intended for developers and IT auditors to understand the "Idea vs. Implementation" for each module.

---

## 1. Core Dependencies (The Engine)
The system is built using **React 18** and **Vite**. Key libraries include:
*   **`react-router-dom`**: Handles role-based navigation without page reloads.
*   **`recharts`**: Powers the HR visual analytics dashboard.
*   **`lucide-react`**: Provides the premium icon set used across the UI.
*   **`qrcode.react`**: Dynamically generates meal tokens for scanning.
*   **`axios`**: Manages all secure communication with the backend API.

---

## 2. Project Structure Overview

### `/src/config`
*   **`api.js`**: The central communication hub. It contains all methods to talk to the backend. 
    *   *Idea*: Centralize all API calls so that if the server URL changes, we only update one file.
*   **`constants.js`**: Stores static values like Role Names and Category labels.

### `/src/components` (The Reusable Bricks)
*   **`BookingPanel.jsx`**: The core meal-ordering interface. It handles date selection and quantity logic.
*   **`LedgerPanel.jsx`**: The most complex table. It displays historical data and dynamically shows/hides "Edit" and "Cancel" buttons based on the user's role (HR vs Employee).
*   **`HistoryPanel.jsx`**: A simplified, read-only view of past orders.
*   **`CancellationPanel.jsx`**: A dedicated page for token-based cancellation. It enforces the **90-minute deadline**.
*   **`Toast.jsx`**: A global context provider that shows the green/red pop-up notifications for success or error.
*   **`MenuBoard.jsx`**: A visual display of the weekly menu retrieved from the server.
*   **`QrPreview.jsx`**: Renders the digital token that the user shows at the canteen desk.
*   **`ServeScannerPanel.jsx`**: Used by canteen staff. It handles token verification and visitor payments.

### `/src/pages` (The Role-Based Portals)
*   **`SplashPage.jsx`**: The premium landing page. It provides the "first impression" with branding and quotes.
*   **`AccessPortal.jsx`**: The login/gatekeeper page. It determines if a user is an Employee, Visitor, or HR and redirects them accordingly.
*   **`HrPortal.jsx`**: The largest module. It contains the dashboard, visual charts, employee search, and the new **Identity Management** dashboard.
*   **`EmployeePortal.jsx`**: The workspace for staff to book meals and view their personal subsidy breakdown.
*   **`VisitorPortal.jsx`**: A simplified interface for external guests, focusing on one-time bookings and on-the-spot payments.

### `/src/styles`
*   **`main.css`**: The "Design System" of the app. It uses Vanilla CSS with CSS Variables for theme management (dark mode aesthetics, brand colors, and animations).

---

## 3. High-Level Logic Flows

### A. The "90-Minute" Restriction Logic
*   *Idea*: Prevent food waste by locking orders 1.5 hours before the meal.
*   *Implementation*: In `CancellationPanel.jsx`, the frontend checks the current time against the meal start time. If the gap is less than 90 minutes, it prevents the user from submitting a cancellation request.

### B. Role-Based Permissions
*   *Idea*: Ensure only HR can modify existing data.
*   *Implementation*: Components like `LedgerPanel` receive a `user` prop. The code uses `user.role === 'hr'` to decide whether to show the "Edit" button. This ensures that even if an employee views their ledger, the modification tools are completely hidden from them.

### C. The Visitor Payment Flow
*   *Idea*: Visitors should pay only when they collect the meal.
*   *Implementation*: In `VisitorPortal.jsx` and `ServeScannerPanel.jsx`, the system keeps visitor orders as "Pending" until verified. Once the staff scans the token, the status flips to "Served" and "Paid" in one atomic action.

---

## 4. Maintenance Notes
*   **Adding a New Page**: Create the `.jsx` file in `/pages`, define the route in `App.jsx`, and add it to the `navItems` array in the respective Portal file.
*   **Updating Themes**: All colors and shadows are controlled via `:root` variables in `main.css`. Change these to update the entire brand appearance instantly.

