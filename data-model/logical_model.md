# Oracle SQL Developer Data Modeler — Logical Model Guide

## What is a Logical Model?

A **Logical Model** (also called an Entity-Relationship Model) describes the
*business concepts* of your system without worrying about which database
software will store the data.  It uses **Entities**, **Attributes** and
**Relationships** as its building blocks.

---

## Entities and Attributes

### Entity: CUSTOMER
| Attribute        | Data Type  | Constraint           |
|------------------|------------|----------------------|
| customer_id (PK) | Integer    | Unique identifier    |
| name             | String(100)| NOT NULL             |
| email            | String(150)| NOT NULL, UNIQUE     |
| phone            | String(15) | NOT NULL, UNIQUE     |
| created_at       | DateTime   | NOT NULL             |
| updated_at       | DateTime   | NOT NULL             |

### Entity: PURCHASE
| Attribute        | Data Type      | Constraint        |
|------------------|----------------|-------------------|
| purchase_id (PK) | Integer        | Unique identifier |
| customer_id (FK) | Integer        | Ref CUSTOMER      |
| amount           | Decimal(10,2)  | NOT NULL, > 0     |
| points_earned    | Integer        | NOT NULL, >= 0    |
| purchase_date    | DateTime       | NOT NULL          |
| notes            | String(255)    | Optional          |

### Entity: REWARD
| Attribute          | Data Type  | Constraint           |
|--------------------|------------|----------------------|
| reward_id (PK)     | Integer    | Unique identifier    |
| name               | String(150)| NOT NULL             |
| description        | Text       | Optional             |
| points_required    | Integer    | NOT NULL, > 0        |
| stock              | Integer    | NOT NULL, >= 0       |
| is_active          | Boolean    | NOT NULL, default 1  |
| created_at         | DateTime   | NOT NULL             |
| updated_at         | DateTime   | NOT NULL             |

### Entity: REDEMPTION
| Attribute          | Data Type  | Constraint           |
|--------------------|------------|----------------------|
| redemption_id (PK) | Integer    | Unique identifier    |
| customer_id (FK)   | Integer    | Ref CUSTOMER         |
| reward_id (FK)     | Integer    | Ref REWARD           |
| points_used        | Integer    | NOT NULL, > 0        |
| status             | Enum       | PENDING/COMPLETED/CANCELLED |
| redemption_date    | DateTime   | NOT NULL             |
| notes              | String(255)| Optional             |

### Entity: POINTS_TRANSACTION
| Attribute          | Data Type  | Constraint               |
|--------------------|------------|--------------------------|
| transaction_id (PK)| Integer    | Unique identifier        |
| customer_id (FK)   | Integer    | Ref CUSTOMER             |
| type               | Enum       | EARN/REDEEM/ADMIN_ADJUSTMENT |
| points             | Integer    | Positive = earn, Negative = redeem |
| balance_after      | Integer    | Running balance snapshot |
| description        | String(255)| NOT NULL                 |
| purchase_id (FK)   | Integer    | Optional ref PURCHASE    |
| redemption_id (FK) | Integer    | Optional ref REDEMPTION  |
| created_at         | DateTime   | NOT NULL                 |

---

## Relationships (Logical Level)

```
CUSTOMER  ──< PURCHASE              1:M (one customer, many purchases)
CUSTOMER  ──< POINTS_TRANSACTION    1:M (one customer, many ledger entries)
CUSTOMER  ──< REDEMPTION            1:M (one customer, many redemptions)
REWARD    ──< REDEMPTION            1:M (one reward, many redemptions)
PURCHASE  ──  POINTS_TRANSACTION    1:1 (one purchase → one EARN entry)
REDEMPTION──  POINTS_TRANSACTION    1:1 (one redemption → one REDEEM entry)
```

---

## How to Create the Logical Model in Oracle SQL Developer Data Modeler

### Step 1 — Open Data Modeler
- Launch **Oracle SQL Developer Data Modeler** from the Start Menu.
- Go to **File > New Design** to create a fresh design.

### Step 2 — Open the Logical Model
- In the left **Browser** panel, expand your design.
- Double-click **Logical Model** to open the logical diagram canvas.

### Step 3 — Create Entities
For each entity listed above:
1. Click the **Entity** tool (box icon) in the toolbar.
2. Click on the canvas to place the entity box.
3. Double-click the entity to open the **Entity Properties** dialog.
4. Set the **Name** (e.g., `CUSTOMER`).
5. Go to the **Attributes** tab and click **Add** to add each attribute.
6. For each attribute, set the name, data type and check **Mandatory** (= NOT NULL).
7. Right-click the attribute you want as PK → **Identifier** → set it as the Primary UID.
8. Click **OK** to save.

### Step 4 — Create Relationships
For each relationship:
1. Click the **Relationship** tool (line icon) in the toolbar.
2. Click the **source entity** first, then the **target entity**.
3. A relationship line appears. Double-click it to edit properties.
4. Set the **Cardinality**:
   - Source side: `One and Only One` (1)
   - Target side: `Zero or More` (*)
5. Set the **Optionality** (mandatory or optional).
6. Name the relationship (e.g., "places", "has", "redeems").
7. Click **OK**.

### Step 5 — Save
- **File > Save** to save as a `.dmd` file (the native Data Modeler format).
- Choose a name like `loyalty_logical.dmd`.

---

## Tips for a Clean Logical Diagram
- Use **Layout > Auto Layout** to auto-arrange entities.
- Keep relationship lines crossing as little as possible.
- Use the **Format** panel to change box colors for visual distinction.
