# Oracle SQL Developer Data Modeler — Relational Model Guide

## What is a Relational Model?

A **Relational Model** translates the logical entities into actual database
**Tables**, **Columns**, **Primary Keys** and **Foreign Keys**.  The relational
model is implementation-aware but still database-neutral (you choose the
target RDBMS later when creating the Physical Model).

---

## Quickest Method — DDL Import

The fastest way to create the relational model is to import the provided DDL:

1. In Data Modeler, go to **File > Import > DDL File…**
2. Browse to `data-model/loyalty_ddl_import.sql` in this project.
3. Under **Database Type**, select **MySQL** (if available in your version)
   or **Generic** as a fallback.
4. Click **Import**.  Data Modeler auto-generates all five tables with their
   columns, PKs, FKs and unique constraints.
5. Open the **Relational Model** diagram canvas and arrange the tables.
6. Use **Layout > Auto Layout** for an initial arrangement.
7. Drag tables into the classic ER layout (see ER Diagram section below).
8. Save the design: **File > Save**.

---

## Manual Method — Creating the Relational Model by Hand

### Step 1 — Switch to Relational Model
- In the Browser panel, expand **Relational Models**.
- Double-click **Relational Model 1** to open the canvas.

### Step 2 — Create Tables
For each table, click the **Table** tool, place it on the canvas, and
double-click to edit properties.

#### Table: customers
| Column        | Type           | Constraints                       |
|---------------|----------------|-----------------------------------|
| customer_id   | INT            | PK, NOT NULL, AUTO_INCREMENT       |
| name          | VARCHAR(100)   | NOT NULL                          |
| email         | VARCHAR(150)   | NOT NULL, UNIQUE                  |
| phone         | VARCHAR(15)    | NOT NULL, UNIQUE                  |
| created_at    | DATETIME       | NOT NULL, DEFAULT CURRENT_TIMESTAMP|
| updated_at    | DATETIME       | NOT NULL, DEFAULT CURRENT_TIMESTAMP|

#### Table: rewards
| Column          | Type           | Constraints                        |
|-----------------|----------------|------------------------------------|
| reward_id       | INT            | PK, NOT NULL, AUTO_INCREMENT        |
| name            | VARCHAR(150)   | NOT NULL                           |
| description     | TEXT           | NULL allowed                       |
| points_required | INT            | NOT NULL, CHECK > 0                |
| stock           | INT            | NOT NULL, DEFAULT 0, CHECK >= 0    |
| is_active       | TINYINT(1)     | NOT NULL, DEFAULT 1                |
| created_at      | DATETIME       | NOT NULL                           |
| updated_at      | DATETIME       | NOT NULL                           |

#### Table: purchases
| Column        | Type            | Constraints                        |
|---------------|-----------------|------------------------------------|
| purchase_id   | INT             | PK, NOT NULL, AUTO_INCREMENT        |
| customer_id   | INT             | NOT NULL, FK → customers           |
| amount        | DECIMAL(10,2)   | NOT NULL, CHECK > 0                |
| points_earned | INT             | NOT NULL, DEFAULT 0, CHECK >= 0    |
| purchase_date | DATETIME        | NOT NULL                           |
| notes         | VARCHAR(255)    | NULL allowed                       |

#### Table: redemptions
| Column          | Type           | Constraints                        |
|-----------------|----------------|------------------------------------|
| redemption_id   | INT            | PK, NOT NULL, AUTO_INCREMENT        |
| customer_id     | INT            | NOT NULL, FK → customers           |
| reward_id       | INT            | NOT NULL, FK → rewards             |
| points_used     | INT            | NOT NULL, CHECK > 0                |
| status          | VARCHAR(20)    | NOT NULL, DEFAULT 'COMPLETED'      |
| redemption_date | DATETIME       | NOT NULL                           |
| notes           | VARCHAR(255)   | NULL allowed                       |

#### Table: points_transactions
| Column         | Type           | Constraints                         |
|----------------|----------------|-------------------------------------|
| transaction_id | INT            | PK, NOT NULL, AUTO_INCREMENT         |
| customer_id    | INT            | NOT NULL, FK → customers            |
| type           | VARCHAR(20)    | NOT NULL (EARN/REDEEM/ADMIN_ADJUSTMENT)|
| points         | INT            | NOT NULL (positive or negative)     |
| balance_after  | INT            | NOT NULL                            |
| description    | VARCHAR(255)   | NOT NULL                            |
| purchase_id    | INT            | NULL, FK → purchases                |
| redemption_id  | INT            | NULL, FK → redemptions              |
| created_at     | DATETIME       | NOT NULL                            |

### Step 3 — Add Foreign Key Relationships
In Data Modeler's relational view:
1. Click the **Foreign Key** tool (arrow icon).
2. Click the **child table** (the one with the FK column), then the **parent table**.
3. Data Modeler opens the FK dialog — select the matching columns.
4. Name the constraint (e.g., `fk_purchase_customer`).
5. Set ON DELETE and ON UPDATE actions.

### Step 4 — Add Unique Constraints
For `customers.email` and `customers.phone`:
1. Double-click the `customers` table.
2. Go to the **Unique Constraints** tab.
3. Add `uq_customer_email` → select `email`.
4. Add `uq_customer_phone` → select `phone`.

---

## Relationship Summary (Relational Level)

| Relationship           | Child Table          | FK Column(s)     | Parent Table   |
|------------------------|----------------------|------------------|----------------|
| Customer → Purchases   | purchases            | customer_id      | customers      |
| Customer → Redemptions | redemptions          | customer_id      | customers      |
| Reward → Redemptions   | redemptions          | reward_id        | rewards        |
| Customer → Transactions| points_transactions  | customer_id      | customers      |
| Purchase → Transactions| points_transactions  | purchase_id      | purchases      |
| Redemption → Transactions| points_transactions| redemption_id    | redemptions    |
