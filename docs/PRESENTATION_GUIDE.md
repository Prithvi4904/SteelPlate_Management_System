# SteelPlate: Digital Canteen Management System
**Presentation for the Board of Directors**

---

## 1. Title Slide
**Project Title:** SteelPlate - Digital Canteen Management System  
**Organization:** Tata Steel Colors  
**Presenter:** [Your Name]  
**Objective:** Streamlining Canteen Operations through Digital Innovation  

---

## 2. Introduction
SteelPlate is a comprehensive, role-based web application designed to digitize the entire meal lifecycle at the Tata Steel Colors canteen. It serves as a single source of truth for meal bookings, verification, and financial reporting, replacing manual logbooks with a seamless digital experience.

---

## 3. Problem Statement
The canteen previously relied on manual headcounts and paper-based tracking. This led to:
- **Food Wastage**: Difficulty in predicting the exact number of meals needed daily.
- **Financial Inaccuracy**: Discrepancies in employee meal subsidies and payroll deductions.
- **Operational Chaos**: Long queues during peak hours due to slow manual verification.
- **Audit Risks**: Lack of historical data for auditing visitor and guest meal expenses.

---

## 4. Project Objectives
- **Zero Wastage**: Precise meal forecasting based on digital bookings.
- **Transparency**: Clear visibility of meal costs for HR and Employees.
- **Efficiency**: Instant verification using QR codes and digital tokens.
- **Scalability**: A system capable of handling hundreds of employees and visitors daily.

---

## 5. Existing System (Manual Process)
- Employees/Visitors would walk in and write their details in a register.
- Canteen staff would manually check the register and serve the meal.
- HR would collect registers at the end of the month to calculate deductions manually in Excel.

---

## 6. Limitations of Existing System
- **Error-Prone**: Human errors in handwriting and data entry.
- **Time-Consuming**: Monthly reconciliation took days of HR effort.
- **No Verification**: No way to ensure only authorized personnel received meals.
- **Lack of Feedback**: No digital loop for employees to share feedback on food quality.

---

## 7. Proposed System (SteelPlate)
A centralized digital portal where every meal is accounted for before it is cooked. It introduces role-specific interfaces for:
- **Employees**: To book and track their own meals.
- **Visitors**: To pay and receive meals via UPI/QR.
- **Canteen Staff**: To verify tokens instantly.
- **HR Managers**: To oversee financials and audit reports.

---

## 8. Solution Overview
SteelPlate uses a **Pre-Book, Scan, and Serve** model. By requiring meals to be booked in advance, the canteen can optimize procurement, and HR can automate the entire financial settlement process.

---

## 9. Key Features
- **Smart Booking**: 90-minute advance booking and cancellation rules.
- **Digital Tokens**: Unique QR-coded tokens for every meal.
- **Recurring Bookings**: One-click booking for the entire month for regular employees.
- **Bulk/Guest Hospitality**: Dedicated HR module for hosting large guest groups.
- **Real-time Analytics**: Live charts for meal consumption and cost distribution.

---

## 10. System Workflow
1. **Booking**: User selects a meal (Breakfast/Lunch/Snacks) on the portal.
2. **Token**: System generates a digital token and QR code.
3. **Verification**: Canteen staff scans the QR code at the serving desk.
4. **Settlement**: System automatically calculates subsidy vs. payable amount for HR reports.

---

## 11. Architecture Diagram
```mermaid
graph TD
    User((Employee/Visitor)) -->|Access| Frontend[React Web Portal]
    Frontend -->|API Requests| Backend[Node.js / Express Server]
    Backend -->|Data Sync| DB[(MySQL Database)]
    HR((HR Manager)) -->|Export Reports| Backend
    Staff((Canteen Staff)) -->|Scan QR| Backend
```

---

## 12. Technologies Used
- **Frontend**: React.js (Vite) for a premium, responsive user interface.
- **Backend**: Node.js & Express.js for fast, scalable API handling.
- **Database**: MySQL (Sequelize ORM) for robust relational data management.
- **Security**: JWT (JSON Web Tokens) for secure, role-based access control.
- **Visuals**: Recharts for dynamic financial data visualization.

---

## 13. Database Overview
The system uses a relational schema:
- **Users**: Secured credentials and employee categories.
- **Orders**: Tracking meal type, date, price, and status (Served/Cancelled/Pending).
- **Reviews**: Feedback linked to specific tokens.
- **Settings**: Dynamic pricing and meal timings managed by HR.

---

## 14. Modules Description
- **Employee Portal**: Personal dashboard for booking, history, and ledger.
- **Visitor Portal**: UPI-integrated payment flow and token generation.
- **Staff Desk**: Simplified view for token verification and menu management.
- **HR Dashboard**: High-level financial analytics and bulk hospitality tools.

---

## 15. Dashboard Overview
The HR Dashboard provides a "Control Center" view:
- **Total Meals Served**: Breakdown by category.
- **Cost Analysis**: Company subsidy vs. Employee share.
- **Menu Management**: Ability to update the weekly menu in real-time.

---

## 16. Reports & Analytics
- **Payable Summaries**: Monthly breakdown per employee for payroll sync.
- **Feedback Sentiment**: Star ratings and comments to monitor canteen performance.
- **Export Facility**: One-click Excel/CSV export for auditing.

---

## 17. Security Features
- **Authentication**: Secure login with password hashing.
- **Authorization**: Strict role separation (Staff cannot see HR reports).
- **Token Integrity**: Tokens are unique and expire after the meal window to prevent reuse.

---

## 18. Business Benefits
- **Data-Driven Decisions**: Know exactly which meals are popular.
- **Brand Image**: Modernizes the workplace experience for employees and visitors.
- **Audit Readiness**: 100% digital trail of every rupee spent on meals.

---

## 19. Financial Benefits
- **Subsidy Optimization**: Accurate calculation of the company’s 45%/33%/25%/10% contribution.
- **Elimination of Leakage**: No "ghost meals" or unauthorized servings.
- **Payroll Integration**: Ready-to-use data for salary deductions.

---

## 20. Operational Benefits
- **Faster Service**: Reduced queue times at the canteen.
- **Waste Reduction**: Canteen knows exactly how much to cook 4 hours in advance.
- **Automated HR**: Reduces monthly manual workload by ~90%.

---

## 21. User Benefits
- **Convenience**: Book meals from your desk or on the way to work.
- **Transparency**: View your own meal history and pending dues anytime.
- **Feedback Loop**: Direct line to HR/Staff regarding food quality.

---

## 22. Challenges Faced
- **Database Migration**: Moving from MongoDB to MySQL while maintaining data integrity.
- **Validation Logic**: Implementing complex time-based rules (e.g., no cancellation 90 mins before meal).
- **Offline Reliability**: Ensuring the system handles large bulk uploads for past offline data.

---

## 23. Testing & Validation
- **UAT (User Acceptance Testing)**: Validated by internal team for role-based access.
- **Edge Case Handling**: Tested for duplicate bookings and expired token attempts.
- **Performance**: Optimized for fast dashboard loading even with thousands of records.

---

## 24. Future Enhancements
- **SSO Integration**: Link with Tata Steel’s corporate login (Active Directory).
- **Mobile App**: Dedicated Android/iOS app with push notifications for meal times.
- **Inventory Linkage**: Link meal bookings directly to raw material procurement.

---

## 25. Conclusion
SteelPlate transforms the canteen from a manual service to a smart, efficient, and transparent business unit. It aligns with Tata Steel’s commitment to digital transformation and employee well-being.

---

## 26. Learning Outcomes
- Developed a deep understanding of full-stack MERN-style architecture.
- Mastered complex relational database modeling with Sequelize.
- Learned the importance of UX in industrial applications to ensure adoption by all age groups.

---

**Thank You!**  
*Any Questions?*
