# System Architecture Overview
## Tata Steel Canteen Management System (SteelPlate)

The following diagram illustrates the high-level architecture and data flow of the system, showcasing the relationship between the client-side portals, the server-side logic, and the relational database.

```mermaid
graph TD
    subgraph "Client Layer (React Frontend)"
        SP[Splash Page] --> AP[Access Portal]
        AP --> HR[HR Portal]
        AP --> EP[Employee Portal]
        AP --> VP[Visitor Portal]
        AP --> CP[Staff Portal]
    end

    subgraph "Application Layer (Node.js & Express)"
        Routes[API Routes]
        Auth[JWT Auth Middleware]
        
        subgraph "Core Services"
            BS[Booking Service]
            RS[Report Service]
            US[User Service]
            AS[Auth Service]
        end
        
        Routes --> Auth
        Auth --> BS
        Auth --> RS
        Auth --> US
        Auth --> AS
    end

    subgraph "Data Layer (MySQL & Sequelize)"
        DB[(MySQL Database)]
        Tables[Users / Orders / Reviews / Settings]
        DB --- Tables
    end

    %% Interactions
    HR & EP & VP & CP <==> |REST API / JSON| Routes
    BS & RS & US & AS <==> |ORM Queries| DB
    
    %% Specific Features
    EP -.-> |90-Min Rule| BS
    CP -.-> |Token Verification| BS
    HR -.-> |Audit Export| RS
    VP -.-> |UPI QR Payment| BS
```

---

## Architectural Components

### 1. Client Layer (React)
*   **Role-Based Access**: The frontend dynamically renders interfaces based on the JWT role (HR, Employee, Staff, Visitor).
*   **State Management**: Uses React Hooks to manage real-time UI updates (e.g., toast notifications and booking calculations). 

### 2. Application Layer (Express.js)
*   **Middleware**: A security layer that verifies the JWT token before allowing any request to reach the database.
*   **Services**: Modular business logic. For example, the `BookingService` handles the 90-minute deadline logic, while the `ReportService` handles complex SQL aggregations for financial exports.

---

## Detailed Logic & Data Flow

### 1. The Request-Response Lifecycle
When a user performs an action (e.g., Booking a Meal):
1.  **Frontend**: The `BookingPanel` collects user input and calculates preliminary costs.
2.  **API Call**: An asynchronous `POST` request is sent via Axios, including the user's **JWT Token** in the header.
3.  **Authentication**: The Backend `Auth Middleware` intercepts the request, verifies the token, and attaches the `User` object to the request.
4.  **Business Logic**: The `BookingService` validates the request (checks the 90-minute deadline, verifies price settings).
5.  **Persistence**: The logic uses **Sequelize ORM** to create an entry in the `Orders` table.
6.  **Response**: The server sends a `201 Created` status with the new Order data (including a unique Token Number).
7.  **UI Feedback**: The Frontend `Toast` component displays a "Booking Successful" message.

### 2. Security & Authentication Model (RBAC)
The system uses **Role-Based Access Control (RBAC)** to ensure maximum data security:
*   **JWT (JSON Web Tokens)**: Upon login, the server issues a signed token containing the user's ID and Role. This token is stored in the browser's `localStorage`.
*   **Backend Guards**: Every sensitive route (like `/api/reports` or `/api/admin`) is wrapped in a `requireRole('hr')` middleware. Even if an attacker knows the URL, the server will reject the request without a valid HR token.
*   **Frontend Guards**: The `App.jsx` router checks the user's role before mounting a portal. An Employee attempting to visit `/hr` will be automatically redirected to the Access Portal.

### 3. Token & Verification Workflow
This is the "Physical" side of the system:
1.  **Generation**: When an order is confirmed, the system generates a unique **Token Number** (e.g., `TSC-12345-6789`).
2.  **Display**: The frontend uses `qrcode.react` to turn this number into a scannable QR code.
3.  **Verification**: Canteen staff use the **Staff Portal** to scan this code. The server checks the token's validity, ensures it hasn't been used, and checks if the current time matches the meal period.
4.  **Settlement**: 
    *   For **Employees**: The status flips to `served` and the cost is logged for monthly salary deduction.
    *   For **Visitors**: A payment interface appears, and once paid, the status flips to `served` and `paid`.

---

## 4. Reporting & Analytics Engine
The `ReportService` is designed for high-performance financial auditing:
*   **Data Aggregation**: Instead of simple counts, it performs complex SQL joins between `Users` and `Orders` to group costs by Department and Role.
*   **Historical Snapshots**: Since prices can change, the system stores the `originalPrice` and `companyContribution` inside the Order record at the time of booking. This ensures that a report generated today for a meal served last month shows the *correct* historical price.
