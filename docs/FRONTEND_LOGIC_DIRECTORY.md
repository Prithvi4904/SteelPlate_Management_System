# Frontend File-by-File Logic Directory
## SteelPlate Canteen Management System

This directory provides the "Working Idea" behind every file in the `frontend/src` directory.

---

### 1. Root Files
*   **`main.jsx`**: 
    *   *Idea*: The application entry point.
    *   *Role*: Bootstraps the React environment and mounts the `App` component into the `index.html` root.
*   **`App.jsx`**:
    *   *Idea*: The Master Router and Gatekeeper.
    *   *Role*: Defines all role-based routes (`/hr`, `/employee`, `/visitor`, `/staff`) and manages the "Auth Guard" logic to ensure users can only access their respective portals.

---

### 2. `/config` Folder (Settings & Connectivity)
*   **`api.js`**: 
    *   *Working Idea*: The "Bridge" between the Frontend and Backend.
    *   *Role*: Contains all `axios` configurations and methods to fetch data from the server. It handles token injection for secure requests.
*   **`constants.js`**:
    *   *Working Idea*: The "Truth Source" for system terms.
    *   *Role*: Standardizes labels like `OFFICER`, `VENDOR`, and `MEAL_TYPES` so that the UI remains consistent with the database.

---

### 3. `/components` Folder (The Feature Bricks)
*   **`BookingPanel.jsx`**:
    *   *Working Idea*: A single-screen ordering system. It manages the state for selected dates and meal types before sending them to the API.
*   **`LedgerPanel.jsx`**: 
    *   *Working Idea*: The Audit Ledger. It's the most interactive component, handling live quantity updates and cancellations while strictly enforcing HR-only permissions.
*   **`HistoryPanel.jsx`**:
    *   *Working Idea*: A simplified timeline. It focuses on showing order progress (Confirmed -> Served -> Feedback) in a clean list format.
*   **`CancellationPanel.jsx`**:
    *   *Working Idea*: The "Graceful Exit" tool. It verifies token numbers and enforces the **90-minute deadline** before allowing a cancellation request.
*   **`Toast.jsx`**:
    *   *Working Idea*: The User Feedback loop. A global utility to show green (success) or red (error) pop-ups after every user action.
*   **`MenuBoard.jsx`**:
    *   *Working Idea*: Digital Signage. Fetches and displays the current weekly menu from the database for user visibility.
*   **`QrPreview.jsx`**:
    *   *Working Idea*: The Mobile Ticket. Generates a QR code based on the unique token number so canteen staff can scan it.
*   **`ServeScannerPanel.jsx`**:
    *   *Working Idea*: The "Counter Desk" interface. Used by staff to process arrivals, verify tokens, and trigger visitor payments.
*   **`VisitorPayments.jsx`**:
    *   *Working Idea*: Payment Reconciliation. Shows visitors their current dues and provides a UPI QR code for settlement.
*   **`BulkOrderPanel.jsx`**:
    *   *Working Idea*: Efficiency Tool. Allows HR to book multiple meals at once for large guest groups or departments.
*   **`SettingsEditor.jsx`**:
    *   *Working Idea*: Control Panel. A generic component used by HR to update the menu, pricing, or service timings without touching the code.

---

### 4. `/pages` Folder (The Environments)
*   **`SplashPage.jsx`**:
    *   *Working Idea*: Brand Impression. A high-aesthetic landing page featuring Tata Steel branding and quotes to establish a premium identity.
*   **`AccessPortal.jsx`**:
    *   *Working Idea*: The "Login Door". Handles credentials and redirects users to their specific role-based environment.
*   **`HrPortal.jsx`**:
    *   *Working Idea*: Administrative Command Center. Orchestrates all HR functions including Analytics, Identity Management, and Search.
*   **`EmployeePortal.jsx`**:
    *   *Working Idea*: Personal Dashboard. A focused area for employees to manage their own meal cycle.
*   **`VisitorPortal.jsx`**:
    *   *Working Idea*: Guest Experience. Optimized for fast, one-time interaction and payment.
*   **`StaffPortal.jsx`**:
    *   *Working Idea*: Operational Hub. Dedicated to the canteen service team for serving meals and verification.

---

### 5. `/utils` Folder (Helpers)
*   **`dateUtils.js`**:
    *   *Working Idea*: Calendar Logic. Standardizes how dates are formatted (e.g., YYYY-MM-DD) to ensure the frontend and backend always match.

---

### 6. `/styles` Folder (The Look & Feel)
*   **`main.css`**:
    *   *Working Idea*: The Visual Identity. Contains all the premium dark-mode styling, glassmorphism effects, and animations that give the app its state-of-the-art feel.
