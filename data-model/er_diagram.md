# ER Diagram — Loyalty Points Management System

## Textual ER Diagram

```
┌────────────────────────┐
│       CUSTOMERS        │
│────────────────────────│
│ PK  customer_id  INT   │◄──────────────┐
│     name   VARCHAR(100)│               │
│ UQ  email  VARCHAR(150)│               │
│ UQ  phone  VARCHAR(15) │               │
│     created_at DATETIME│               │
│     updated_at DATETIME│               │
└────────────┬───────────┘               │
             │ 1                          │
             │ M                          │ 1
    ┌────────▼───────────┐    ┌──────────┴──────────────┐
    │      PURCHASES     │    │        REDEMPTIONS       │
    │────────────────────│    │─────────────────────────│
    │ PK purchase_id INT │    │ PK redemption_id INT     │
    │ FK customer_id INT │    │ FK customer_id  INT      │
    │    amount DEC(10,2)│    │ FK reward_id    INT──────┐
    │    points_earned   │    │    points_used  INT      ││
    │    purchase_date   │    │    status VARCHAR(20)    │││
    │    notes VARCHAR   │    │    redemption_date       │││
    └────────┬───────────┘    └──────────┬───────────────┘│
             │ 1                         │ 1              ││
             │                           │                ││
    ┌────────▼───────────────────────────▼───────────┐   ││
    │               POINTS_TRANSACTIONS               │   ││
    │────────────────────────────────────────────────│   ││
    │ PK transaction_id    INT                        │   ││
    │ FK customer_id       INT ──────────────────────►(FK to CUSTOMERS)
    │    type  VARCHAR(20)  (EARN|REDEEM|ADMIN_ADJ)  │   ││
    │    points INT                                   │   ││
    │    balance_after INT                            │   ││
    │    description VARCHAR(255)                     │   ││
    │ FK purchase_id  INT (nullable)                  │   ││
    │ FK redemption_id INT (nullable)                 │   ││
    │    created_at DATETIME                          │   ││
    └─────────────────────────────────────────────────┘   ││
                                                           ││
                                        ┌──────────────────┘│
                                        │                   │
                               ┌────────▼──────────┐        │
                               │      REWARDS       │◄───────┘
                               │──────────────────── │
                               │ PK reward_id INT    │
                               │    name VARCHAR(150)│
                               │    description TEXT │
                               │    points_required  │
                               │    stock INT        │
                               │    is_active BOOL   │
                               │    created_at       │
                               │    updated_at       │
                               └─────────────────────┘
```

---

## Relationship Table

| Relationship Name     | Type | From Table          | From Side | To Table            | To Side |
|-----------------------|------|---------------------|-----------|---------------------|---------|
| places                | 1:M  | customers           | 1         | purchases           | M       |
| earns via             | 1:M  | customers           | 1         | points_transactions | M       |
| requests              | 1:M  | customers           | 1         | redemptions         | M       |
| fulfills              | 1:M  | rewards             | 1         | redemptions         | M       |
| generates             | 1:1  | purchases           | 1         | points_transactions | 0..1    |
| triggers              | 1:1  | redemptions         | 1         | points_transactions | 0..1    |

---

## Cardinality Notation

- `1` = exactly one (mandatory)
- `M` = zero or more (optional many)
- `0..1` = zero or one (optional one)

---

## Key Design Decisions

### 1. Ledger-Based Points Balance
Points balance is **never stored** in the `customers` table.  Every EARN and
REDEEM operation creates a row in `points_transactions`.  The balance is always
computed as `SUM(points)` from that table.  This approach:
- Provides a full audit trail
- Prevents manual editing of a balance field
- Makes it impossible to have a negative balance without a matching transaction

### 2. Nullable FKs in points_transactions
`purchase_id` and `redemption_id` are nullable because:
- An ADMIN_ADJUSTMENT transaction has neither
- An EARN transaction links to `purchase_id` only
- A REDEEM transaction links to `redemption_id` only

### 3. MySQL Transactions for Data Integrity
Two operations use BEGIN / COMMIT / ROLLBACK:
1. **Recording a purchase** — both the `purchases` row and the
   `points_transactions` EARN row must succeed together.
2. **Redeeming a reward** — the `redemptions` row, `points_transactions`
   REDEEM row and `rewards.stock` decrement must all succeed together.

### 4. FOR UPDATE Lock
When redeeming, the backend issues `SELECT … FOR UPDATE` on the rewards row
to prevent two simultaneous redemptions from both seeing `stock = 1` and both
succeeding, leaving the stock at -1.
