# Data Flow Diagrams: SteelPlate Canteen Management System

The following diagrams illustrate the data flow of the SteelPlate application using Mermaid.js.

## Level 0 DFD (Context Diagram)
The Level 0 DFD shows the entire system as a single process interacting with external entities (Users, Staff, HR).

```mermaid
graph TD
    %% Entities
    EMP["Employee"]
    VIS["Visitor"]
    STF["Canteen Staff"]
    HR["HR Administrator"]

    %% Core System
    SYS(("0.0\nSteelPlate Canteen\nManagement System"))

    %% Employee Flows
    EMP -- "Login, Bookings, Cancellations, Feedback" --> SYS
    SYS -- "QR Tokens, Ledgers, Menus, Status" --> EMP

    %% Visitor Flows
    VIS -- "Login, Bookings, UPI Payments" --> SYS
    SYS -- "QR Tokens, UPI Prompts, Menus" --> VIS

    %% Staff Flows
    STF -- "Token Scans, Service Confirmation" --> SYS
    SYS -- "Verification Results, Queue Monitor" --> STF

    %% HR Flows
    HR -- "Configurations, Special Orders, Settlements" --> SYS
    SYS -- "Audit Reports, Financial Analytics" --> HR

    classDef entity fill:#2c3e50,stroke:#34495e,stroke-width:2px,color:#fff,font-weight:bold;
    classDef process fill:#e67e22,stroke:#d35400,stroke-width:2px,color:#fff,font-weight:bold,shape:circle;
    
    class EMP,VIS,STF,HR entity;
    class SYS process;
```

---

## Level 1 DFD
The Level 1 DFD breaks down the main system into major sub-processes and shows how data moves between these processes and the data stores (Database tables).

```mermaid
graph TD
    %% External Entities
    EMP["Employee / Visitor"]
    STF["Canteen Staff"]
    HR["HR Administrator"]

    %% Processes
    P1(("1.0\nAuth &\nUser Mgmt"))
    P2(("2.0\nMenu &\nPricing Config"))
    P3(("3.0\nOrder\nManagement"))
    P4(("4.0\nToken\nVerification"))
    P5(("5.0\nFinancial\nSettlement"))
    P6(("6.0\nReporting &\nFeedback"))

    %% Data Stores
    D1[("D1: Users DB")]
    D2[("D2: Orders DB")]
    D3[("D3: System Settings")]
    D4[("D4: Reviews DB")]

    %% Flows: Auth & User Mgmt
    EMP -- "Credentials" --> P1
    HR -- "User Profiles" --> P1
    P1 <--> D1

    %% Flows: Menu & Pricing
    HR -- "Prices, Timings, Menus" --> P2
    P2 <--> D3
    D3 -- "Menu Data" --> P3

    %% Flows: Order Management
    EMP -- "Meal Requests, Cancellations" --> P3
    HR -- "Special Orders" --> P3
    P3 <--> D2
    D1 -- "User Role/Category" --> P3

    %% Flows: Token Verification
    STF -- "Scanned QR / Token ID" --> P4
    P4 <--> D2
    D3 -- "Service Timings" --> P4
    P4 -- "Status (Served/Expired)" --> STF

    %% Flows: Financial Settlement
    EMP -- "UPI Payments (Visitors)" --> P5
    HR -- "Bulk Salary Deductions" --> P5
    P5 <--> D2
    P5 -- "Updated Ledgers" --> EMP

    %% Flows: Reporting & Feedback
    EMP -- "Ratings & Comments" --> P6
    P6 <--> D4
    P6 -- "HR Responses" --> EMP
    D2 -- "Historical Order Data" --> P6
    P6 -- "Analytics & PDF/Excel" --> HR

    classDef entity fill:#2c3e50,stroke:#34495e,stroke-width:2px,color:#fff,font-weight:bold;
    classDef process fill:#e67e22,stroke:#d35400,stroke-width:2px,color:#fff,font-weight:bold,shape:circle;
    classDef datastore fill:#27ae60,stroke:#2ecc71,stroke-width:2px,color:#fff;
    
    class EMP,STF,HR entity;
    class P1,P2,P3,P4,P5,P6 process;
    class D1,D2,D3,D4 datastore;
```
