# Tata Steel Colors Canteen System - Interview Preparation Guide

This document is specifically designed to help you prepare for technical interviews regarding your internship project. It covers the core technologies, the architecture of the system, technical decisions made, and potential questions you might be asked.

---

## 1. The Technology Stack

You built this application using the **MERN Stack** (MongoDB, Express, React, Node.js), optimized with modern build tools.

*   **Frontend Library:** **React 18** (Using modern Functional Components and Hooks).
*   **Frontend Bundler:** **Vite** (Chosen over Create React App because it uses native ES modules for significantly faster hot-module reloading and optimized production builds).
*   **Routing:** **React Router v6** (Handles client-side routing, protected routes, and layout shells).
*   **Styling:** **Vanilla CSS** with a custom Design System (No Tailwind/Bootstrap. You built a custom glassmorphism and grid-based UI system from scratch to maintain full control over the aesthetic).
*   **Backend Server:** **Node.js** with **Express.js**.
*   **Database:** **MongoDB** with **Mongoose** (Object Data Modeling library).
*   **QR Scanner:** Built using native browser APIs (`getUserMedia` and the experimental `BarcodeDetector` API) to avoid heavy third-party libraries.

---

## 2. System Architecture & Flow Structure

The application is structured around a **Role-Based Access Control (RBAC)** architecture. 

### A. Frontend Flow
1.  **Entry Point (`App.jsx`):** The application mounts here. It checks local storage for an active session and fetches the global `dashboard` payload.
2.  **Public vs. Private:** 
    *   Unauthenticated users land on `HomePage.jsx` and can access role-specific login pages.
    *   Authenticated users hit `PortalRouter.jsx`, which inspects their `role` (employee, visitor, hr, staff) and renders the correct Portal component.
3.  **Layout Shells (`PortalLayout.jsx`):** The app uses CSS Grid to create fixed layout shells (`app-shell`, `hp-shell`). The page itself does not scroll; only the internal content wrappers (`*-page-body`) scroll vertically. This creates a native app-like experience.

### B. Backend Flow (MVC Pattern)
The backend follows a strict Model-View-Controller (MVC) adaptation (Controller-Service-Model).
1.  **Routes (`bookingRoutes.js`):** Intercepts the HTTP requests. Uses middleware like `requireAuth` and `requireRole` to secure endpoints.
2.  **Controllers (`bookingController.js`):** Extracts request parameters/body and passes them to the Service layer. Handles HTTP responses (sending JSON).
3.  **Services (`bookingService.js`):** Contains the core business logic (e.g., checking meal cutoff times, generating random tokens, aggregating data).
4.  **Models (`Order.js`, `User.js`):** Mongoose schemas that define the shape of the data and interact directly with MongoDB.

---

## 3. Core Technical Features & How They Work

### Feature 1: Dynamic Meal Booking & Cutoff Logic
*   **How it works:** When a user books a meal, the backend (`bookingRules.js`) checks the current time (`now`) against the `startHour` and `cutoffMinutes` for that specific meal.
*   **Why it matters:** It prevents employees from booking meals after the kitchen has finalized preparations, preventing food waste.

### Feature 2: Real-time Staff Queue (Polling)
*   **How it works:** In the Staff Portal, the `TokenDeskPage` uses a `setInterval` inside a `useEffect` hook to poll the `/staff/orders` endpoint every 5 seconds.
*   **Why it matters:** When an employee scans their QR code and marks their meal as served, the kitchen display updates almost instantly without requiring the canteen staff to manually refresh the page.

### Feature 3: QR Code Scanning
*   **How it works:** The `CameraQrScanner.jsx` component requests camera permissions via `navigator.mediaDevices.getUserMedia()`. It draws the video feed onto an invisible HTML `<canvas>`, and uses the native `BarcodeDetector` API to scan the canvas frames for QR codes.
*   **Fallback:** If the browser doesn't support the native BarcodeDetector API, it gracefully falls back to a manual input field.

### Feature 4: HR Reconciliation Engine
*   **How it works:** The backend dynamically aggregates all pending orders for employees. Instead of using a fixed price, the `Order` model permanently saves the `price` at the time of booking. The HR dashboard calculates the exact `totalPendingPayable` by iterating through historical orders.

---

## 4. Potential Interview Questions & How to Answer Them

### Q1: "Why did you choose Vite over Create React App?"
**Answer:** "Create React App uses Webpack under the hood, which bundles the entire application before it can be served during development. Vite uses native ES modules (ESM) to serve source code directly to the browser, making server start-up almost instantaneous. It also uses Rollup for production builds, which results in highly optimized asset delivery."

### Q2: "How did you handle state management in this application?"
**Answer:** "I kept state management localized and efficient. Instead of importing heavy libraries like Redux, I used React's Context API and standard hook composition (`useState`, `useEffect`, `useMemo`). For example, I built a custom hook `useDashboardData` that fetches the core state once at the `App.jsx` level, and passes it down to the Portals, minimizing unnecessary API calls."

### Q3: "How is security implemented in your backend?"
**Answer:** "I implemented a JWT-style session system (via `tokenService.js`). Every request to a protected route passes through an Express middleware (`requireAuth`). The middleware validates the token. Furthermore, I implemented Role-Based Access Control (`requireRole('hr', 'staff')`) middleware to ensure an employee cannot hit HR or Staff endpoints."

### Q4: "How did you make the application responsive?"
**Answer:** "I took a mobile-first approach using Vanilla CSS. I utilized CSS Grid and Flexbox heavily. For example, the `overview-grid` uses `grid-template-columns: repeat(auto-fit, minmax(280px, 1fr))`, which automatically wraps elements into single columns on mobile devices without needing complex media queries. I also implemented an internal scrolling mechanism so the main navigation header remains fixed on mobile."

### Q5: "What was the most challenging part of the project?"
**Answer:** *(Personalize this)* "One interesting challenge was handling the live QR scanning logic and token verification. Getting the camera to stream to a canvas, reading the QR payload, matching it to our `TOK-` regex pattern, and immediately updating the Canteen Staff's dashboard via short-polling required careful synchronization between the frontend component lifecycle and the backend database."

---

## 5. File Usage Quick-Reference

*   **`frontend/src/App.jsx`**: The brain of the frontend. Fetches initial data and handles routing.
*   **`frontend/src/styles/main.css`**: The global design system. Contains all glassmorphic effects (`rgba(255,255,255, 0.06)`), layout shells, and responsive grids.
*   **`backend/src/server.js`**: The Express server initialization and middleware stack.
*   **`backend/src/controllers/bookingController.js`**: Connects HTTP requests to business logic.
*   **`backend/src/services/bookingService.js`**: The heaviest backend file. Contains the math and rules for generating tokens, verifying orders, and updating MongoDB.
*   **`backend/src/models/Order.js`**: The schema for every meal transaction.

Good luck with your interview preparation! Focus on explaining *why* you chose specific layouts, how the MERN stack pieces communicate, and your mobile-first design decisions.
