# Physical Model — Oracle SQL Developer Data Modeler

## Important Note on Platform Support

> **Data Modeler Platform Limitation:**
> Oracle SQL Developer Data Modeler versions before 23.1 do not include a
> MySQL physical model target by default.  The built-in physical targets are
> primarily **Oracle Database** platforms.
>
> **What this means for you:**
> - You can design the logical and relational models in Data Modeler perfectly.
> - To create a *MySQL-specific* physical design (storage engines, MySQL
>   data types, MySQL indexes) use the `database/database.sql` DDL file
>   provided in this project — that file IS the MySQL physical design.
> - In Data Modeler you can create an **Oracle** physical model for academic
>   demonstration purposes, then explain the MySQL-specific differences in
>   your project report.

---

## Option A — Create an Oracle Physical Model in Data Modeler
*(For academic demonstration; use the MySQL DDL for the actual database)*

### Steps
1. In the Data Modeler Browser panel, expand **Physical Models**.
2. Right-click **Physical Models** → **New Physical Model**.
3. In the dialog, choose **Oracle Database 19c** (or the latest available).
4. Click **OK**.
5. In the relational model diagram, select all tables (**Ctrl+A**).
6. Go to **Engineer > Engineer to Physical Model…**
7. Select the physical model you just created.
8. Click **Engineer**.  Data Modeler creates the Oracle-equivalent DDL.
9. Review the generated DDL via **View > DDL Preview**.

### Oracle vs MySQL Differences to Note in Report
| Feature          | Oracle (Physical Model) | MySQL (Actual DDL)        |
|------------------|-------------------------|---------------------------|
| Auto-increment   | SEQUENCE + TRIGGER       | AUTO_INCREMENT column attr|
| Boolean          | NUMBER(1)               | TINYINT(1)                |
| Text type        | VARCHAR2(n)             | VARCHAR(n)                |
| Timestamps       | TIMESTAMP               | DATETIME                  |
| Enum type        | CHECK constraint        | ENUM('val1','val2',…)      |
| Engine           | N/A                     | ENGINE=InnoDB             |
| Charset          | NLS_CHARACTERSET        | CHARACTER SET utf8mb4     |

---

## Option B — MySQL Physical Design (Provided DDL File)

The file `database/database.sql` contains the complete **MySQL 8 physical
design** including:
- `CREATE DATABASE loyalty_db CHARACTER SET utf8mb4`
- All five tables with MySQL-native types and constraints
- CHECK constraints (supported in MySQL 8+)
- Indexes on all FK columns and commonly queried columns
- Views: `vw_customer_balances`, `vw_dashboard_stats`
- Sample INSERT data

This DDL is the authoritative physical implementation of the system.

---

## Exporting from Data Modeler

### Export the Design File (.dmd)
- **File > Save** saves the native `.dmd` format.  
- The `.dmd` file is a ZIP-based XML archive — commit it to your project.
- Share it by placing it in `data-model/` folder.

### Export DDL from Data Modeler
- In the relational diagram, go to **File > Export > DDL File…**
- Choose **Oracle** (or the closest available target).
- This generates Oracle-syntax SQL — useful for the Oracle Lab requirement.
- **For MySQL**, use the hand-crafted `database/database.sql` instead.

### Export as Image (ER Diagram)
- In the relational diagram, go to **File > Export > To Image…**
- Choose PNG or JPEG.
- Save as `data-model/er_diagram.png`.
- Include this in your project report.
