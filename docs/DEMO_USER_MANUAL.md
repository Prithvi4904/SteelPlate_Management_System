# SteelPlate Demo Guide & User Manual
## Presentation Scenario Walkthrough

This guide provides a step-by-step walkthrough for demonstrating the key functionalities of the Tata Steel Canteen Management System to stakeholders.

---

### Phase 1: Identity & Access Management (HR Portal)
**Objective**: Show how HR manages the workforce and visitors with full audit tracking.

1.  **Login as HR**: Use `hr.manager` / `hr123`.
2.  **Navigate to "User Management"**:
    *   **Show Bifurcation**: Point out the dashboard cards (Officers, Non-Officers, Vendors, etc.). Click on them to show how the list instantly filters.
    *   **Add a User**: Create a new test user. Note that the system prevents duplicate IDs.
    *   **Remove a User**: Deactivate a user. Point out the "Removal Date" that appears in the list—this is the **Soft Delete** mechanism for audit compliance.
    *   **View Deactivated**: Click the "Deactivated" card to show the archive of all former personnel.

---

### Phase 2: The Booking Lifecycle & Restrictions
**Objective**: Demonstrate the intelligent rules that prevent waste and maintain discipline.

1.  **Login as Employee**: Use `TSC1001`.
2.  **Place an Order**: Book a meal for **Tomorrow**.
3.  **Demonstrate the 90-Minute Rule**:
    *   Try to **Cancel** an order for a meal that starts in less than 90 minutes.
    *   **Expected Result**: A red error toast: *"Cancellation deadline passed..."* This shows the system prevents last-minute waste.
4.  **HR Authority (Override)**:
    *   Log back in as **HR**.
    *   Search for the same employee (`TSC1001`) in **Employee Search**.
    *   **Action**: Cancel that same "locked" order. 
    *   **Point of Emphasis**: HR has the ultimate power to override time restrictions for emergency cases.

---

### Phase 3: Visitor "Pay-on-Serve" Flow
**Objective**: Show how the system handles external guests without billing them to the company.

1.  **Login as Visitor**: Use `VIS2001` / `9000011111`.
2.  **Show the QR Token**: Explain that visitors pay at the canteen desk.
3.  **Switch to Staff View**: Log in as `canteen.staff` / `staff123`.
4.  **Scan/Verify**: Verify the visitor's token.
    *   **Result**: Point out that the visitor's status changes to **Served** and **Paid** simultaneously.

---

### Phase 4: Financial Auditing & Reporting
**Objective**: Demonstrate how the company tracks costs and subsidies.

1.  **Visual Analytics**: Show the HR dashboard charts. Point out the bifurcation of costs between Employee, Visitor, and Offline records.
2.  **Generate Report**: Download a report for the current month.
3.  **Explain the "Not Taken" Logic**:
    *   Show an order marked as `not_taken`.
    *   **Key Point**: Even if a user misses their meal, the cost is included in the report because the food was prepared.
    *   **Visitor Exception**: Note that unpaid visitor orders that weren't taken are **automatically excluded** from reports to keep financials clean.

---

### Demo Credentials Reference:
| Role | Username/ID | Password/Phone |
| :--- | :--- | :--- |
| **HR Manager** | `hr.manager` | `hr123` |
| **Canteen Staff** | `canteen.staff` | `staff123` |
| **Employee** | `TSC1001` | `9876543210` |
| **Visitor** | `VIS2001` | `9000011111` |
| **New Exec (Test)**| `TSC1100` | (From HR Portal) |

---
**Technical Note**: If the demo is on a fresh system, ensure `npm run dev` is running for both frontend and backend, and MySQL service is active.
