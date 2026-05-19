# Frontend Complete Technical Specification
## System: SteelPlate Canteen Management

This document provides a sequential, deep-dive analysis of the frontend architecture. It outlines the **Thought** (Reasoning), **Logic** (Code implementation), and **Use Case** (Business value) for every file in the system.

---

## 1. Project-Level Dependencies
The system relies on these specific libraries to ensure a premium, industrial-grade experience:

| Dependency | Purpose | Use Case |
| :--- | :--- | :--- |
| **React 18** | UI Library | Building a fast, component-based single-page application (SPA). |
| **Vite** | Build Tool | Providing near-instant development starts and optimized production builds. |
| **React Router DOM** | Navigation | Managing role-based routing (HR vs. Staff vs. Employee). |
| **Axios** | HTTP Client | Handling secure, asynchronous communication with the MySQL backend. |
| **Recharts** | Data Visualization | Generating the HR analytics graphs and bifurcation charts. |
| **Lucide React** | Icons | Providing clean, consistent industrial iconography. |
| **QR Code React** | Token Gen | Creating scannable digital tokens for meal verification. |
| **Date-fns** | Date Logic | Managing complex meal time calculations and deadlines. |

---

## 2. Sequential Folder & File Breakdown

### Root Directory (`/src`)

#### **`main.jsx`**
*   **Thought**: Need a reliable entry point that connects the React virtual DOM to the real HTML.
*   **Logic**: Uses `ReactDOM.createRoot` to mount the application. It wraps the app in a `BrowserRouter` to enable URL-based navigation.
*   **Use Case**: Ensures the application loads correctly when the user visits the root URL.

#### **`App.jsx`**
*   **Thought**: Create a central gatekeeper that manages user state and permissions.
*   **Logic**: Uses `useState` for authentication and `Routes`/`Route` for navigation. It includes "Conditional Rendering" to redirect users if they try to access a page they don't have permission for.
*   **Use Case**: Prevents a Visitor from accessing HR Analytics or an Employee from seeing Staff scanning tools.

---

### Configuration Directory (`/src/config`)

#### **`api.js`**
*   **Thought**: Centralize all server communication to prevent code duplication.
*   **Logic**: Creates an `axios` instance with a base URL. It includes interceptors that automatically attach the JWT (JSON Web Token) from `localStorage` to every request.
*   **Use Case**: Simplifies debugging; if the server URL changes, you only update it here once.

#### **`constants.js`**
*   **Thought**: Prevent "Magic Strings" (hard-coded text) from causing bugs.
*   **Logic**: Exports constant objects like `ROLES`, `MEAL_TYPES`, and `STATUS`.
*   **Use Case**: Ensures that if the backend expects "confirmed" (lowercase), the frontend doesn't accidentally send "Confirmed" (uppercase).

---

### Component Directory (`/src/components`)

#### **`LedgerPanel.jsx`**
*   **Thought**: Create a unified view for current and past transactions.
*   **Logic**: A complex state-managed table that filters rows based on date. It checks `user.role` to conditionally render "Edit" or "Cancel" buttons.
*   **Use Case**: Allows HR to fix quantity errors while letting Employees cancel their own bookings.

#### **`BookingPanel.jsx`**
*   **Thought**: Provide a "Zero-Friction" ordering experience.
*   **Logic**: Uses a state-driven form that fetches current prices and subsidies from `SystemSettings`. It calculates the `payableAmount` in real-time as the user changes quantity.
*   **Use Case**: Employees can see exactly how much they will be charged before they hit "Confirm".

#### **`CancellationPanel.jsx`**
*   **Thought**: Enforce discipline in meal management.
*   **Logic**: Implements the **90-Minute Rule**. It calculates `mealStartTime - currentTime`. If the result is < 90 mins, the "Submit" button is disabled or triggers an error.
*   **Use Case**: Prevents the canteen from wasting food that has already started being prepared.

#### **`Toast.jsx`**
*   **Thought**: Keep the user informed of background processes.
*   **Logic**: A dynamic UI overlay that receives messages and types (`success` or `error`). It uses a `useEffect` timer to auto-hide after 3 seconds.
*   **Use Case**: Instant feedback when an order is successful or a login fails.

---

### Pages Directory (`/src/pages`)

#### **`HrPortal.jsx`**
*   **Thought**: A multi-functional workspace for canteen administrators.
*   **Logic**: A "Parent" component that manages sub-routes for Dashboard, Search, and User Management. It contains the logic for fetching global analytics data.
*   **Use Case**: HR can manage the entire canteen ecosystem from a single tab.

#### **`SplashPage.jsx`**
*   **Thought**: Establish the "Tata Steel Colors" premium branding immediately.
*   **Logic**: Uses high-impact CSS animations and a "kinetic marquee" to display core values. It focuses on aesthetics and loading speed.
*   **Use Case**: Creating a sense of trust and professionalism for users and visitors.

#### **`AccessPortal.jsx`**
*   **Thought**: A simple, secure multi-login gate.
*   **Logic**: Houses separate forms for Employees (ID-based) and Staff/HR (Username-based). It validates inputs before making the login API call.
*   **Use Case**: One single URL (`/access`) handles every type of user in the company.

---

### Utils & Styles Directory

#### **`dateUtils.js`**
*   **Thought**: Standardize time across different timezones and browsers.
*   **Logic**: Helper functions that convert JS Dates into `YYYY-MM-DD` strings.
*   **Use Case**: Prevents the database from getting inconsistent date formats.

#### **`main.css`**
*   **Thought**: A single source of truth for the app's "Industrial Dark" design.
*   **Logic**: Defines global CSS variables (`--brand`, `--bg`, `--surface`). It uses "Glassmorphism" (blur + transparency) for a modern, state-of-the-art look.
*   **Use Case**: Making the app look like a premium software suite rather than a basic web tool.
