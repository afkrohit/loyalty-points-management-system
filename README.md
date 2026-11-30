# 🏆 Loyalty Points Management System

**B.Tech 3rd Semester — Oracle Project Lab**  
**Technology Stack:** HTML5 · CSS3 · Bootstrap 5 · JavaScript · Node.js · Express.js · MySQL 8

---

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Features](#features)
3. [Project Structure](#project-structure)
4. [Prerequisites](#prerequisites)
5. [Setup Instructions (Windows PowerShell)](#setup-instructions)
6. [Running the Application](#running-the-application)
7. [API Endpoints Reference](#api-endpoints)
8. [Database Design](#database-design)
9. [Testing Guide](#testing-guide)
10. [Oracle SQL Developer Data Modeler](#data-modeler)

---

## Project Overview

The Loyalty Points Management System is a full-stack web application that allows businesses to:
- Register customers and track their purchase history
- Automatically calculate and credit loyalty points (1 point per Rs. 100 spent)
- Manage a catalog of rewards that customers can redeem with their points
- Maintain a complete audit trail of all points earned and redeemed
- View real-time dashboard statistics

---

## Features

| Module | Features |
|--------|----------|
| Dashboard | Live stats: customers, purchases, points earned/redeemed, active rewards, total revenue. Recent transactions and purchases. |
| Customers | Add, view, edit, delete customers. Search by name/email/phone. View individual points balance and history. |
| Purchases | Record purchases with auto point calculation. Points rule: `FLOOR(amount / 100)`. MySQL transaction ensures consistency. |
| Points History | Full ledger with EARN, REDEEM, ADMIN_ADJUSTMENT types. Filter by customer or type. Never allows negative balance. |
| Rewards | Add, edit, delete rewards. Set points cost and stock. Toggle active/inactive. |
| Redemptions | Redeem rewards with automatic point deduction and stock reduction. Guards against insufficient points and out-of-stock. |

---

## Project Structure

```
Loyalty Points Management System/
├── backend/
│   ├── config/db.js              # MySQL connection pool
│   ├── controllers/              # Request handlers (MVC)
│   ├── models/                   # SQL query functions
│   ├── routes/                   # Express route definitions
│   ├── middleware/errorHandler.js
│   ├── server.js                 # App entry point
│   ├── .env                      # Your local config (not committed)
│   └── .env.example              # Safe template to share
├── frontend/
│   ├── index.html                # Dashboard
│   ├── customers.html
│   ├── purchases.html
│   ├── rewards.html
│   ├── redemptions.html
│   ├── points.html
│   ├── css/style.css
│   └── js/                       # One JS file per page
├── database/
│   └── database.sql              # Full schema + sample data
├── data-model/
│   ├── logical_model.md          # Data Modeler guide
│   ├── relational_model.md
│   ├── physical_model.md
│   ├── er_diagram.md
│   └── loyalty_ddl_import.sql    # Import into Data Modeler
├── documentation/
│   └── project_report.md
└── README.md
```

---

## Prerequisites

Before starting, make sure the following are installed:

| Software | Version | Download |
|----------|---------|----------|
| Node.js  | 18+ | https://nodejs.org |
| MySQL 8  | 8.0+ | https://dev.mysql.com/downloads/ |
| MySQL Workbench | 8.0+ | https://dev.mysql.com/downloads/workbench/ |
| Git (optional) | Any | https://git-scm.com |

---

## Setup Instructions

Open **Windows PowerShell** (not Command Prompt) and follow these steps exactly.

### Step 1 — Verify Node.js and npm are installed
```powershell
node --version
npm --version
```
You should see version numbers like `v18.x.x` and `9.x.x`.

### Step 2 — Navigate to the project folder
```powershell
cd "d:\2 year\anti gravity\Loyalty Points Management System"
```

### Step 3 — Install backend dependencies
```powershell
cd backend
npm install
```
This installs: `express`, `mysql2`, `cors`, `dotenv`, `nodemon`.

### Step 4 — Set up the database in MySQL Workbench

1. Open **MySQL Workbench**.
2. Connect to your local MySQL server (usually `root@localhost`).
3. Click the **SQL** editor tab (the + icon or File > New Query Tab).
4. Click **File > Open SQL Script…**
5. Browse to `database/database.sql` in this project folder.
6. Click the ⚡ **Execute All** button (or press **Ctrl+Shift+Enter**).
7. You should see green checkmarks for all statements.
8. In the **Schemas** panel (left side), right-click and select **Refresh All**.
9. You should now see the `loyalty_db` database with 5 tables.

### Step 5 — Configure the .env file
```powershell
# You are still in the backend/ folder
Copy-Item .env.example .env
notepad .env
```
Edit the file to match your MySQL password:
```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_actual_mysql_password
DB_NAME=loyalty_db
PORT=3000
NODE_ENV=development
```
Save and close Notepad.

### Step 6 — Verify the database connection (optional quick test)
```powershell
node -e "require('dotenv').config(); const mysql = require('mysql2'); const c = mysql.createConnection({host:process.env.DB_HOST,user:process.env.DB_USER,password:process.env.DB_PASSWORD,database:process.env.DB_NAME}); c.connect(err => { if(err){console.error('FAIL:',err.message)}else{console.log('SUCCESS: Connected to MySQL!')} c.end()});"
```
Expected output: `SUCCESS: Connected to MySQL!`

---

## Running the Application

### Start the backend server
```powershell
# Make sure you are in the backend/ folder
npm start
```
You should see:
```
✅ Loyalty Points Management System
   Server running at: http://localhost:3000
   API base URL:      http://localhost:3000/api
```

### Open the frontend
Open your browser and go to: **http://localhost:3000**

The backend serves the `frontend/` folder automatically, so no separate web
server is needed.

> **For development with auto-restart:**
> ```powershell
> npm run dev
> ```
> This uses `nodemon` to automatically restart the server when you save changes.

---

## API Endpoints

Base URL: `http://localhost:3000/api`

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/dashboard/stats` | All dashboard statistics and recent activity |

### Customers
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/customers` | List all customers (with points balance) |
| GET | `/customers?search=keyword` | Search customers |
| GET | `/customers/:id` | Get one customer with full details |
| POST | `/customers` | Add new customer |
| PUT | `/customers/:id` | Update customer |
| DELETE | `/customers/:id` | Delete customer |
| GET | `/customers/:id/balance` | Get current points balance |

### Purchases
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/purchases` | List all purchases |
| GET | `/purchases/customer/:id` | Purchases for one customer |
| POST | `/purchases` | Record a purchase (MySQL transaction) |

### Rewards
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/rewards` | List all rewards |
| GET | `/rewards?active=true` | Only active rewards with stock |
| GET | `/rewards/:id` | Get one reward |
| POST | `/rewards` | Create reward |
| PUT | `/rewards/:id` | Update reward |
| DELETE | `/rewards/:id` | Delete reward |

### Redemptions
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/redemptions` | List all redemptions |
| GET | `/redemptions/customer/:id` | Redemptions for one customer |
| POST | `/redemptions` | Redeem reward (MySQL transaction) |

### Points
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/points` | All transactions (last 200) |
| GET | `/points/customer/:id` | Customer transactions + balance |
| POST | `/points/adjust` | Admin points adjustment |

---

## Database Design

### Tables Summary

| Table | Rows (sample) | Purpose |
|-------|---------------|---------|
| `customers` | 15 | Customer profiles |
| `purchases` | 26 | Purchase records |
| `rewards` | 10 | Reward catalog |
| `redemptions` | 5 | Redemption records |
| `points_transactions` | 33 | Complete points ledger |

### Points Calculation Rule
```
points_earned = FLOOR(purchase_amount / 100)
Examples:
  Rs. 350  → 3 points
  Rs. 1000 → 10 points
  Rs. 99   → 0 points
  Rs. 2450 → 24 points
```

### Database Transactions Used
1. **Recording a Purchase** (`purchaseModel.createPurchase`):
   - BEGIN → INSERT purchase → INSERT points_transaction (EARN) → COMMIT
   - On error: ROLLBACK (no partial data)

2. **Redeeming a Reward** (`redemptionModel.createRedemption`):
   - BEGIN → SELECT reward FOR UPDATE → validate points & stock → INSERT redemption → INSERT points_transaction (REDEEM) → UPDATE reward stock → COMMIT
   - On error: ROLLBACK

---

## Testing Guide

Use these PowerShell commands to test the API directly (while server is running).

### Test 1 — Health check
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/health"
```

### Test 2 — Get dashboard stats
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/dashboard/stats"
```

### Test 3 — Add a customer
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/customers" -Method POST `
  -ContentType "application/json" `
  -Body '{"name":"Test User","email":"test@test.com","phone":"9999999999"}'
```

### Test 4 — Record a purchase (auto calculates points)
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/purchases" -Method POST `
  -ContentType "application/json" `
  -Body '{"customer_id":1,"amount":1500,"notes":"Test purchase"}'
```
Expected: `points_earned = 15`

### Test 5 — Redeem a reward
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/redemptions" -Method POST `
  -ContentType "application/json" `
  -Body '{"customer_id":1,"reward_id":1}'
```

### Test 6 — Test insufficient points (should fail)
```powershell
# First check a customer's balance
Invoke-RestMethod -Uri "http://localhost:3000/api/customers/4/balance"
# Then try to redeem a high-cost reward
Invoke-RestMethod -Uri "http://localhost:3000/api/redemptions" -Method POST `
  -ContentType "application/json" `
  -Body '{"customer_id":4,"reward_id":3}'
```
Expected error: `"Insufficient points. You need 200 points but only have X."`

### Test 7 — Verify in MySQL Workbench
After performing operations through the website:
```sql
-- Run these in MySQL Workbench to verify
SELECT * FROM customers;
SELECT * FROM purchases ORDER BY purchase_date DESC;
SELECT * FROM points_transactions ORDER BY created_at DESC;
SELECT * FROM vw_customer_balances;
SELECT * FROM redemptions;
```

---

## Data Modeler

Refer to the `data-model/` folder for:
- `logical_model.md` — step-by-step guide to create the logical ER model
- `relational_model.md` — guide to create the relational model (or use DDL import)
- `physical_model.md` — Oracle vs MySQL physical model explanation
- `er_diagram.md` — complete textual ER diagram and relationship documentation
- `loyalty_ddl_import.sql` — import this file into Data Modeler via File > Import > DDL

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| `ECONNREFUSED` on start | MySQL service not running. Open Services (services.msc) and start MySQL80. |
| `ER_ACCESS_DENIED_ERROR` | Wrong password in `.env`. Check and update `DB_PASSWORD`. |
| `ER_BAD_DB_ERROR` | Database not created yet. Run `database/database.sql` in MySQL Workbench. |
| Port 3000 in use | Change `PORT=3001` in `.env` and restart. |
| Browser shows blank page | Make sure server is running and URL is `http://localhost:3000`. |
| `nodemon: command not found` | Run `npm install` again inside the `backend/` folder. |

---

*Loyalty Points Management System — B.Tech 3rd Semester Oracle Project Lab*  
*Built with Node.js + Express + MySQL 8 + Bootstrap 5*
