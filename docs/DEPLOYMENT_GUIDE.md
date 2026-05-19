# Deployment & Prerequisites Guide

This document outlines the hosting options, hardware requirements, and software prerequisites for deploying the **Tata Steel Canteen Management System**.

## 1. Hosting Strategy

Given the industrial and secure nature of Tata Steel operations, there are two primary hosting paths:

### A. On-Premise / Internal Intranet (Recommended)
Host the application on a server within the Tata Steel local area network (LAN).
- **Pros**: Maximum data security, no internet required for employees, low latency.
- **Cons**: Requires internal IT maintenance.

### B. Cloud Hosting (Azure / AWS / Google Cloud)
Host the application on a virtual private server (VPS).
- **Pros**: Accessible from anywhere, managed backups, high availability.
- **Cons**: Requires internet connectivity and monthly subscription costs.

---

## 2. Hardware Prerequisites

### Server Specifications (Central Hosting)
To handle ~500–1000 users, the following minimum specifications are recommended for the host machine:
- **Processor**: Quad-core CPU (Intel i5 or Xeon equivalent).
- **RAM**: 8 GB DDR4.
- **Storage**: 50 GB SSD (for database growth and logs).
- **Network**: Gigabit Ethernet for stable internal connections.

### Canteen Terminal (Service Point)
At the meal serving desk, you will need:
- **Device**: A Tablet (Android/iPad) or a compact Laptop/PC.
- **QR Scanner**: 2D Barcode/QR Scanner (Handheld USB or Fixed Desktop type).
- **Connectivity**: Stable Wi-Fi or Ethernet.

### Employee/Visitor Devices
- Users can access the system via their own smartphones (Android/iOS) or desktop browsers.

---

## 3. Software Prerequisites

### Backend Infrastructure
- **Operating System**: Linux (Ubuntu 22.04 LTS is highly recommended) or Windows Server 2019+.
- **Node.js**: Version 18.x or 20.x (LTS).
- **Database**: MySQL Community Server 8.0+.
- **Process Manager**: [PM2](https://pm2.keymetrics.io/) (to ensure the backend restarts automatically on failure).

### Web Server & Security
- **Nginx**: Used as a Reverse Proxy to handle incoming traffic and SSL (HTTPS).
- **SSL Certificate**: Required for secure data transmission (Self-signed for Intranet or Let's Encrypt for Cloud).

### Client Browser Support
- Google Chrome (Version 100+)
- Microsoft Edge
- Safari (iOS 15+)

---

## 4. Deployment Checklist

1. [ ] **Database Setup**: Install MySQL and create a database named `canteen_db`.
2. [ ] **Environment Config**: Setup `.env` file with production `DB_PASSWORD` and `JWT_SECRET`.
3. [ ] **Build Frontend**: Run `npm run build` in the frontend directory to generate optimized static files.
4. [ ] **Backend Service**: Start the backend using PM2: `pm2 start src/server.js --name "canteen-api"`.
5. [ ] **Nginx Config**: Map the domain (e.g., `canteen.tatasteel.com`) to the frontend build folder and proxy `/api` requests to the backend port.
6. [ ] **Firewall**: Ensure ports 80 (HTTP) and 443 (HTTPS) are open.

---

## 5. Maintenance Recommendations
- **Database Backups**: Schedule a nightly `mysqldump` to an external drive.
- **Log Rotation**: Monitor `pm2 logs` to prevent disk space exhaustion.
- **Scaling**: If concurrent users exceed 2000, consider a dedicated MySQL server instance.
