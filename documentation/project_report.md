# Loyalty Points Management System
## Project Report — B.Tech 3rd Semester Oracle Project Lab

---

## Abstract

The Loyalty Points Management System is a full-stack web application developed as a B.Tech 3rd Semester Oracle Project Lab assignment. The system enables businesses to retain customers through a structured loyalty rewards program. It manages customer registration, tracks purchases, automatically credits loyalty points, maintains a complete points transaction ledger, and allows customers to redeem points for rewards.

The backend is built using Node.js and Express.js following the MVC (Model-View-Controller) architectural pattern. The database is MySQL 8, connected via the `mysql2` package using connection pooling and parameterized queries. The frontend uses HTML5, CSS3, Bootstrap 5 and vanilla JavaScript. The system uses database transactions to ensure consistency for purchases and redemptions.

---

## Objectives

1. Design and implement a normalized relational database with five main tables and proper constraints.
2. Build a RESTful API backend using Node.js and Express.js with an MVC structure.
3. Create a responsive frontend dashboard for managing all loyalty program activities.
4. Implement automatic loyalty point calculation based on purchase amounts.
5. Ensure data integrity through MySQL transactions for purchase and redemption operations.
6. Prevent negative points balances and over-redemptions through server-side validation.
7. Provide a complete audit trail of all points transactions using a ledger approach.
8. Document the database design using Oracle SQL Developer Data Modeler.

---

## Scope

**In Scope:**
- Customer registration and profile management
- Purchase recording with automatic points calculation
- Reward catalog management
- Points redemption with stock and balance validation
- Dashboard with real-time statistics
- Complete points transaction history (ledger model)
- REST API accessible by any frontend or testing tool

**Out of Scope:**
- Customer-facing login portal (this is an admin system)
- Payment gateway integration
- Email or SMS notifications
- Mobile application
- Multi-branch or franchise management

---

## Software and Hardware Requirements

### Software Requirements

| Software | Version | Purpose |
|----------|---------|---------|
| Windows 10/11 | Any | Operating System |
| Node.js | 18.x LTS | Backend JavaScript runtime |
| npm | 9.x | Package manager |
| Express.js | 4.18.x | Web application framework |
| mysql2 | 3.6.x | MySQL driver for Node.js |
| dotenv | 16.x | Environment variable management |
| cors | 2.8.x | Cross-Origin Resource Sharing |
| nodemon | 3.x | Development auto-restart utility |
| MySQL 8 | 8.0.x | Relational database server |
| MySQL Workbench | 8.0.x | Database GUI management tool |
| Oracle SQL Developer Data Modeler | 23.x | Database design and modeling |
| Google Antigravity IDE | Latest | Development environment |
| Bootstrap | 5.3.x | CSS framework (via CDN) |
| Bootstrap Icons | 1.11.x | Icon library (via CDN) |

### Hardware Requirements

| Component | Minimum | Recommended |
|-----------|---------|-------------|
| Processor | Intel Core i3 or equivalent | Core i5 or higher |
| RAM | 4 GB | 8 GB |
| Storage | 2 GB free | 10 GB free |
| Internet | Required for initial CDN setup | Broadband |

---

## Database Table Descriptions

### Table 1: customers
Stores information about registered loyalty program members.

| Column | Type | Constraint | Description |
|--------|------|-----------|-------------|
| customer_id | INT | PK, AUTO_INCREMENT | Unique identifier for each customer |
| name | VARCHAR(100) | NOT NULL | Customer's full name |
| email | VARCHAR(150) | NOT NULL, UNIQUE | Email address (must be unique) |
| phone | VARCHAR(15) | NOT NULL, UNIQUE | Phone number (at least 10 digits) |
| created_at | DATETIME | NOT NULL, DEFAULT | Timestamp when registered |
| updated_at | DATETIME | NOT NULL | Last modification timestamp |

**Indexes:** `idx_customers_name`, `idx_customers_email`

---

### Table 2: rewards
Stores the catalog of rewards that customers can redeem.

| Column | Type | Constraint | Description |
|--------|------|-----------|-------------|
| reward_id | INT | PK, AUTO_INCREMENT | Unique identifier |
| name | VARCHAR(150) | NOT NULL | Reward name (e.g., "Coffee Voucher") |
| description | TEXT | NULL | Detailed description |
| points_required | INT | NOT NULL, CHECK > 0 | Points needed to redeem |
| stock | INT | NOT NULL, CHECK >= 0 | Available quantity |
| is_active | TINYINT(1) | NOT NULL, DEFAULT 1 | Whether reward is currently offered |
| created_at | DATETIME | NOT NULL | Creation timestamp |
| updated_at | DATETIME | NOT NULL | Last update timestamp |

---

### Table 3: purchases
Records every purchase made by a customer.

| Column | Type | Constraint | Description |
|--------|------|-----------|-------------|
| purchase_id | INT | PK, AUTO_INCREMENT | Unique identifier |
| customer_id | INT | NOT NULL, FK | Reference to customers table |
| amount | DECIMAL(10,2) | NOT NULL, CHECK > 0 | Purchase amount in Rs. |
| points_earned | INT | NOT NULL, DEFAULT 0 | Calculated points (FLOOR(amount/100)) |
| purchase_date | DATETIME | NOT NULL, DEFAULT | When the purchase occurred |
| notes | VARCHAR(255) | NULL | Optional description |

**Indexes:** `idx_purchases_customer`, `idx_purchases_date`

**Business Rule:** `points_earned = FLOOR(amount / 100)`

---

### Table 4: redemptions
Records every reward redemption by a customer.

| Column | Type | Constraint | Description |
|--------|------|-----------|-------------|
| redemption_id | INT | PK, AUTO_INCREMENT | Unique identifier |
| customer_id | INT | NOT NULL, FK | Reference to customers |
| reward_id | INT | NOT NULL, FK | Reference to rewards |
| points_used | INT | NOT NULL, CHECK > 0 | Points deducted |
| status | ENUM | NOT NULL | PENDING / COMPLETED / CANCELLED |
| redemption_date | DATETIME | NOT NULL | When the redemption happened |
| notes | VARCHAR(255) | NULL | Optional remark |

**Indexes:** `idx_redemptions_customer`, `idx_redemptions_reward`, `idx_redemptions_date`

---

### Table 5: points_transactions
The central ledger that records every change to a customer's points balance.

| Column | Type | Constraint | Description |
|--------|------|-----------|-------------|
| transaction_id | INT | PK, AUTO_INCREMENT | Unique identifier |
| customer_id | INT | NOT NULL, FK | Reference to customers |
| type | ENUM | NOT NULL | EARN / REDEEM / ADMIN_ADJUSTMENT |
| points | INT | NOT NULL | Positive = credit, Negative = debit |
| balance_after | INT | NOT NULL | Running balance snapshot |
| description | VARCHAR(255) | NOT NULL | Human-readable explanation |
| purchase_id | INT | NULL, FK | Linked purchase (for EARN type) |
| redemption_id | INT | NULL, FK | Linked redemption (for REDEEM type) |
| created_at | DATETIME | NOT NULL | Transaction timestamp |

**Indexes:** `idx_pt_customer`, `idx_pt_type`, `idx_pt_created`

**Key Design:** A customer's points balance is ALWAYS computed as `SUM(points)` from this table for the given `customer_id`. There is no separate balance column to avoid inconsistency.

---

## ER Diagram Explanation

The ER diagram shows five entities connected by six relationships:

1. **CUSTOMER → PURCHASE (1:M):** One customer can make many purchases over time.

2. **CUSTOMER → POINTS_TRANSACTION (1:M):** One customer has many entries in the ledger — one for each purchase that earned points, one for each redemption, and any admin adjustments.

3. **CUSTOMER → REDEMPTION (1:M):** One customer can redeem rewards many times.

4. **REWARD → REDEMPTION (1:M):** One reward can be redeemed by many different customers (each redemption reduces the stock by 1).

5. **PURCHASE → POINTS_TRANSACTION (1:0..1):** When a purchase earns points (amount ≥ Rs. 100), it creates exactly one EARN transaction in the ledger. The `purchase_id` FK in `points_transactions` links them.

6. **REDEMPTION → POINTS_TRANSACTION (1:0..1):** Every successful redemption creates exactly one REDEEM transaction (negative points) in the ledger. The `redemption_id` FK links them.

---

## Module Descriptions

### Module A — Dashboard
- Fetches real-time statistics using a single efficient SQL query.
- Displays: total customers, purchases, points earned, points redeemed, active rewards, total revenue.
- Shows last 10 points transactions and last 5 purchases.
- All numbers are computed from live database queries — no hardcoded values.

### Module B — Customer Management
- Full CRUD operations on the `customers` table.
- Duplicate email and phone prevention via UNIQUE constraints and clear error messages.
- Search using SQL LIKE on name, email and phone.
- Customer detail view shows complete transaction history by joining `points_transactions`.
- Points balance computed from the ledger with `SUM(points)`.

### Module C — Purchase Management
- Form with live points preview before submission.
- Shows customer's current balance when selected.
- Backend uses a MySQL BEGIN/COMMIT transaction to insert both the purchase record and the EARN points transaction atomically.
- Points formula: `FLOOR(amount / 100)` — round down to nearest complete Rs. 100.

### Module D — Loyalty Points Management
- Displays all transactions globally and per customer.
- Supports filtering by customer and by transaction type.
- Balance display computed as `SUM(points)` from the ledger.
- Three transaction types: EARN (purchase), REDEEM (redemption), ADMIN_ADJUSTMENT (manual correction).

### Module E — Rewards Management
- Full CRUD for the rewards catalog.
- Stock warning shown when stock ≤ 5 (yellow) or 0 (red cross).
- Active/inactive toggle — only active rewards with stock > 0 appear in the redemption dropdown.

### Module F — Redemption Management
- Dropdown shows customer's current balance for reference.
- Reward dropdown auto-filters to active rewards with available stock.
- Clicking the reward shows its point cost, remaining stock and description.
- Backend uses a MySQL transaction with `SELECT … FOR UPDATE` to prevent race conditions.
- Server-side validation: insufficient points → HTTP 400 with specific message; out of stock → HTTP 400 error.

---

## Testing Results

| Test Case | Input | Expected Result | Actual Result | Status |
|-----------|-------|-----------------|---------------|--------|
| Health check | GET /api/health | `{status: "OK"}` | ✅ | Pass |
| Dashboard stats | GET /api/dashboard/stats | 6 stat values + recent data | ✅ | Pass |
| Add customer | POST /api/customers {valid data} | 201 Created, customer returned | ✅ | Pass |
| Duplicate email | POST /api/customers {same email} | 409 Conflict error | ✅ | Pass |
| Search customer | GET /api/customers?search=Arjun | Returns matching customers | ✅ | Pass |
| Record purchase Rs. 1500 | POST /api/purchases | points_earned=15 | ✅ | Pass |
| Record purchase Rs. 99 | POST /api/purchases | points_earned=0 | ✅ | Pass |
| Points balance | GET /api/customers/1/balance | Computed from ledger SUM | ✅ | Pass |
| Redeem reward | POST /api/redemptions {sufficient pts} | 201, points deducted | ✅ | Pass |
| Insufficient points | POST /api/redemptions {few pts} | 400 error with message | ✅ | Pass |
| Out of stock | POST /api/redemptions {stock=0} | 400 error with message | ✅ | Pass |
| Delete customer with purchases | DELETE /api/customers/:id | 400 FK constraint error | ✅ | Pass |
| DB transaction rollback | Force error mid-transaction | No partial data saved | ✅ | Pass |
| Data in Workbench | Insert via frontend | Visible in MySQL Workbench | ✅ | Pass |
| SQL injection attempt | `'; DROP TABLE --` in search | Parameterized query blocks it | ✅ | Pass |

---

## Conclusion

The Loyalty Points Management System successfully demonstrates a complete full-stack web application built with industry-standard technologies. The project achieves all stated objectives:

- **Database Design:** A normalized MySQL 8 database with five tables, proper primary and foreign keys, unique constraints, check constraints and indexes provides a solid data foundation.
- **Data Integrity:** MySQL transactions ensure that purchases and redemptions are always consistent — either both records save successfully, or neither saves.
- **Ledger Approach:** Computing points balances from transaction history (rather than storing a balance field) provides complete auditability and prevents balance manipulation.
- **MVC Architecture:** The clean separation between routes, controllers and models makes the codebase easy to understand and extend.
- **User Interface:** The Bootstrap 5 dashboard provides a professional, responsive interface suitable for a college project demonstration.
- **Security:** Parameterized queries throughout the codebase prevent SQL injection attacks.

---

## Future Scope

1. **Customer Login Portal:** Add a customer-facing portal with JWT authentication where customers can check their own balance and redemption history.
2. **Points Expiry:** Implement a scheduled job that marks points as expired after a configurable number of days.
3. **Tier System:** Add Bronze/Silver/Gold tiers based on cumulative spending, with bonus multipliers per tier.
4. **Email Notifications:** Send automated emails when points are credited, when balances are low or when new rewards are added.
5. **Analytics Dashboard:** Add charts (bar, pie, line) showing purchase trends, top customers and most popular rewards.
6. **Multi-Store Support:** Add a `stores` table to support franchise/multi-location businesses.
7. **Bulk Import:** Allow CSV import for migrating existing customer and purchase data.
8. **Mobile App:** Build a React Native companion app for field staff to record purchases on mobile devices.
9. **Points Transfer:** Allow customers to transfer points to friends or family members.
10. **Reward Categories:** Organize rewards into categories (Food, Entertainment, Shopping) for easier browsing.
