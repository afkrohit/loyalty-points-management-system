-- ============================================================
-- Loyalty Points Management System
-- Database: MySQL 8
-- File: database.sql
-- Description: Full DDL with constraints, indexes and realistic sample data
-- ============================================================

-- Step 1: Create and select the database
CREATE DATABASE IF NOT EXISTS loyalty_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE loyalty_db;

-- ============================================================
-- Step 2: Drop tables in reverse dependency order (safe re-run)
-- ============================================================
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS points_transactions;
DROP TABLE IF EXISTS redemptions;
DROP TABLE IF EXISTS purchases;
DROP TABLE IF EXISTS rewards;
DROP TABLE IF EXISTS customers;

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- TABLE 1: customers
-- ============================================================
CREATE TABLE customers (
    customer_id   INT            NOT NULL AUTO_INCREMENT,
    name          VARCHAR(100)   NOT NULL,
    email         VARCHAR(150)   NOT NULL,
    phone         VARCHAR(15)    NOT NULL,
    created_at    DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP
                                          ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT pk_customers     PRIMARY KEY (customer_id),
    CONSTRAINT uq_customer_email UNIQUE (email),
    CONSTRAINT uq_customer_phone UNIQUE (phone),
    CONSTRAINT chk_customer_phone CHECK (LENGTH(phone) >= 10)
);

CREATE INDEX idx_customers_name  ON customers (name);
CREATE INDEX idx_customers_email ON customers (email);

-- ============================================================
-- TABLE 2: rewards
-- ============================================================
CREATE TABLE rewards (
    reward_id       INT            NOT NULL AUTO_INCREMENT,
    name            VARCHAR(150)   NOT NULL,
    description     TEXT,
    points_required INT            NOT NULL,
    stock           INT            NOT NULL DEFAULT 0,
    is_active       TINYINT(1)     NOT NULL DEFAULT 1,
    created_at      DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP
                                            ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT pk_rewards              PRIMARY KEY (reward_id),
    CONSTRAINT chk_points_required     CHECK (points_required > 0),
    CONSTRAINT chk_reward_stock        CHECK (stock >= 0)
);

-- ============================================================
-- TABLE 3: purchases
-- ============================================================
CREATE TABLE purchases (
    purchase_id    INT             NOT NULL AUTO_INCREMENT,
    customer_id    INT             NOT NULL,
    amount         DECIMAL(10, 2)  NOT NULL,
    points_earned  INT             NOT NULL DEFAULT 0,
    purchase_date  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    notes          VARCHAR(255),

    CONSTRAINT pk_purchases           PRIMARY KEY (purchase_id),
    CONSTRAINT fk_purchase_customer   FOREIGN KEY (customer_id)
                                      REFERENCES customers (customer_id)
                                      ON DELETE RESTRICT
                                      ON UPDATE CASCADE,
    CONSTRAINT chk_purchase_amount    CHECK (amount > 0),
    CONSTRAINT chk_purchase_points    CHECK (points_earned >= 0)
);

CREATE INDEX idx_purchases_customer  ON purchases (customer_id);
CREATE INDEX idx_purchases_date      ON purchases (purchase_date);

-- ============================================================
-- TABLE 4: redemptions
-- ============================================================
CREATE TABLE redemptions (
    redemption_id    INT          NOT NULL AUTO_INCREMENT,
    customer_id      INT          NOT NULL,
    reward_id        INT          NOT NULL,
    points_used      INT          NOT NULL,
    status           ENUM('PENDING', 'COMPLETED', 'CANCELLED')
                                  NOT NULL DEFAULT 'COMPLETED',
    redemption_date  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    notes            VARCHAR(255),

    CONSTRAINT pk_redemptions         PRIMARY KEY (redemption_id),
    CONSTRAINT fk_redemption_customer FOREIGN KEY (customer_id)
                                      REFERENCES customers (customer_id)
                                      ON DELETE RESTRICT
                                      ON UPDATE CASCADE,
    CONSTRAINT fk_redemption_reward   FOREIGN KEY (reward_id)
                                      REFERENCES rewards (reward_id)
                                      ON DELETE RESTRICT
                                      ON UPDATE CASCADE,
    CONSTRAINT chk_redemption_points  CHECK (points_used > 0)
);

CREATE INDEX idx_redemptions_customer ON redemptions (customer_id);
CREATE INDEX idx_redemptions_reward   ON redemptions (reward_id);
CREATE INDEX idx_redemptions_date     ON redemptions (redemption_date);

-- ============================================================
-- TABLE 5: points_transactions
-- ============================================================
CREATE TABLE points_transactions (
    transaction_id   INT          NOT NULL AUTO_INCREMENT,
    customer_id      INT          NOT NULL,
    type             ENUM('EARN', 'REDEEM', 'ADMIN_ADJUSTMENT')
                                  NOT NULL,
    points           INT          NOT NULL,
    balance_after    INT          NOT NULL,
    description      VARCHAR(255) NOT NULL,
    purchase_id      INT          NULL,
    redemption_id    INT          NULL,
    created_at       DATETIME     NOT NULL  DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT pk_points_transactions   PRIMARY KEY (transaction_id),
    CONSTRAINT fk_pt_customer           FOREIGN KEY (customer_id)
                                        REFERENCES customers (customer_id)
                                        ON DELETE RESTRICT
                                        ON UPDATE CASCADE,
    CONSTRAINT fk_pt_purchase           FOREIGN KEY (purchase_id)
                                        REFERENCES purchases (purchase_id)
                                        ON DELETE SET NULL
                                        ON UPDATE CASCADE,
    CONSTRAINT fk_pt_redemption         FOREIGN KEY (redemption_id)
                                        REFERENCES redemptions (redemption_id)
                                        ON DELETE SET NULL
                                        ON UPDATE CASCADE
);

CREATE INDEX idx_pt_customer   ON points_transactions (customer_id);
CREATE INDEX idx_pt_type       ON points_transactions (type);
CREATE INDEX idx_pt_created    ON points_transactions (created_at);

-- ============================================================
-- VIEWS
-- ============================================================
CREATE OR REPLACE VIEW vw_customer_balances AS
SELECT
    c.customer_id,
    c.name,
    c.email,
    c.phone,
    COALESCE(SUM(pt.points), 0) AS points_balance
FROM customers c
LEFT JOIN points_transactions pt ON c.customer_id = pt.customer_id
GROUP BY c.customer_id, c.name, c.email, c.phone;

CREATE OR REPLACE VIEW vw_dashboard_stats AS
SELECT
    (SELECT COUNT(*) FROM customers)                              AS total_customers,
    (SELECT COUNT(*) FROM purchases)                              AS total_purchases,
    (SELECT COALESCE(SUM(points_earned), 0) FROM purchases)       AS total_points_earned,
    (SELECT COALESCE(SUM(points_used), 0) FROM redemptions
     WHERE status = 'COMPLETED')                                  AS total_points_redeemed,
    (SELECT COUNT(*) FROM rewards WHERE is_active = 1)            AS total_active_rewards,
    (SELECT COALESCE(SUM(amount), 0) FROM purchases)              AS total_purchase_amount;

-- ============================================================
-- REALISTIC SAMPLE DATA
-- 15 Customers, 10 Rewards, 26 Purchases (~Rs. 58,850 total), 5 Redemptions
-- Average order value ~Rs. 2,263 (consistent with retail/store loyalty)
-- ============================================================

-- 1. Customers (15)
INSERT INTO customers (name, email, phone, created_at) VALUES
  ('Arjun Sharma',        'arjun.sharma@email.com',        '9876543210', '2026-08-05 10:15:00'),
  ('Priya Patel',         'priya.patel@email.com',         '9876543211', '2026-08-12 11:30:00'),
  ('Rahul Verma',         'rahul.verma@email.com',         '9876543212', '2026-08-19 14:20:00'),
  ('Sunita Reddy',        'sunita.reddy@email.com',        '9876543213', '2026-09-02 09:45:00'),
  ('Vikram Nair',         'vikram.nair@email.com',         '9876543214', '2026-09-10 16:10:00'),
  ('Meera Joshi',         'meera.joshi@email.com',         '9876543215', '2026-09-18 12:00:00'),
  ('Deepak Gupta',        'deepak.gupta@email.com',        '9876543216', '2026-09-25 15:40:00'),
  ('Ananya Iyer',         'ananya.iyer@email.com',         '9876543217', '2026-10-01 10:05:00'),
  ('Rohan Kulkarni',      'rohan.kulkarni@email.com',      '9876543218', '2026-10-06 13:25:00'),
  ('Kavita Deshmukh',     'kavita.deshmukh@email.com',     '9876543219', '2026-10-11 17:50:00'),
  ('Siddharth Rao',       'siddharth.rao@email.com',       '9876543220', '2026-10-15 11:15:00'),
  ('Neha Kapoor',         'neha.kapoor@email.com',         '9876543221', '2026-10-20 14:35:00'),
  ('Aditya Menon',        'aditya.menon@email.com',        '9876543222', '2026-10-24 16:45:00'),
  ('Pooja Malhotra',      'pooja.malhotra@email.com',      '9876543223', '2026-11-01 10:30:00'),
  ('Karthik Subramanian', 'karthik.subramanian@email.com', '9876543224', '2026-11-05 12:20:00');

-- 2. Rewards (10)
INSERT INTO rewards (name, description, points_required, stock) VALUES
  ('Snack & Tea Combo',     'Complimentary tea & snack at partner cafe',   30, 120),
  ('Coffee Voucher',        'Free artisan coffee at any partner cafe',       50, 100),
  ('Pizza Discount',        '20% off on medium or large pizza orders',       80,  75),
  ('Gym Day Pass',          '1-day fitness center access pass',             100,  40),
  ('Book Voucher',          'Rs. 150 off at any partner bookstore',         120,  60),
  ('Movie Ticket',          '1 free multiplex ticket (any regular show)',   150,  50),
  ('Amazon Gift Card',      'Rs. 200 Amazon Pay digital gift card',         200,  30),
  ('Spa & Wellness Coupon', 'Relaxing 30-min wellness session discount',    250,  20),
  ('Wireless Earbuds',      'Bluetooth true wireless earbuds',              400,  15),
  ('Smartwatch Voucher',    'Rs. 500 off on fitness smartwatches',          500,  10);

-- 3. Purchases (26) — realistic retail amounts (Rs. 950 - Rs. 4,500), chronological order
INSERT INTO purchases (customer_id, amount, points_earned, purchase_date, notes) VALUES
  (1,  1850.00, 18, '2026-10-02 10:15:00', 'Phone case & charger'),
  (2,  2400.00, 24, '2026-10-04 12:30:00', 'Kitchen storage set'),
  (3,  4200.00, 42, '2026-10-06 15:45:00', 'Formal shirt & trousers'),
  (4,  1200.00, 12, '2026-10-08 11:20:00', 'Casual kurta'),
  (5,  4500.00, 45, '2026-10-10 17:10:00', 'Bluetooth speaker'),
  (6,   950.00,  9, '2026-10-12 13:05:00', 'Novels & notebooks'),
  (7,  2750.00, 27, '2026-10-14 16:40:00', 'Running shorts & socks'),
  (8,  3100.00, 31, '2026-10-16 14:15:00', 'Skincare & cosmetics'),
  (9,  1800.00, 18, '2026-10-18 18:00:00', 'Monthly groceries'),
  (10, 1550.00, 15, '2026-10-20 11:50:00', 'Herbal tea & snacks'),
  (1,  3600.00, 36, '2026-10-22 15:25:00', 'Denim jacket'),
  (3,  3900.00, 39, '2026-10-24 10:40:00', 'Wireless mouse & pad'),
  (5,  3800.00, 38, '2026-10-26 16:15:00', 'Backpack & travel kit'),
  (7,  2850.00, 28, '2026-10-28 13:30:00', 'Sports shoes'),
  (9,  3450.00, 34, '2026-11-01 12:10:00', 'Organic pantry items'),
  (11, 3250.00, 32, '2026-11-03 17:20:00', 'Home coffee press'),
  (12, 2200.00, 22, '2026-11-05 14:50:00', 'Tote bag'),
  (2,  1950.00, 19, '2026-11-08 11:05:00', 'Yoga mat & bottle'),
  (4,  2150.00, 21, '2026-11-11 16:30:00', 'Cookware pan'),
  (6,  1650.00, 16, '2026-11-14 10:45:00', 'Art brushes & sketchpad'),
  (5,  2900.00, 29, '2026-11-18 15:15:00', 'Power bank'),
  (8,  2300.00, 23, '2026-11-19 13:40:00', 'Desk lamp'),
  (10, 2450.00, 24, '2026-11-21 18:10:00', 'Winter scarf & sweater'),
  (13, 1750.00, 17, '2026-11-24 12:20:00', 'Phone stand & cable'),
  (14, 1900.00, 19, '2026-11-26 14:10:00', 'Bakery & coffee beans'),
  (15, 2650.00, 26, '2026-11-27 17:40:00', 'Fitness tracker band');

-- 4. Points Transactions for EARN (26 entries, matching purchases 1..26)
INSERT INTO points_transactions (customer_id, type, points, balance_after, description, purchase_id, created_at) VALUES
  (1,  'EARN', 18,  18, 'Points earned on purchase #1 (Rs. 1850)',   1,  '2026-10-02 10:15:00'),
  (2,  'EARN', 24,  24, 'Points earned on purchase #2 (Rs. 2400)',   2,  '2026-10-04 12:30:00'),
  (3,  'EARN', 42,  42, 'Points earned on purchase #3 (Rs. 4200)',   3,  '2026-10-06 15:45:00'),
  (4,  'EARN', 12,  12, 'Points earned on purchase #4 (Rs. 1200)',   4,  '2026-10-08 11:20:00'),
  (5,  'EARN', 45,  45, 'Points earned on purchase #5 (Rs. 4500)',   5,  '2026-10-10 17:10:00'),
  (6,  'EARN',  9,   9, 'Points earned on purchase #6 (Rs. 950)',    6,  '2026-10-12 13:05:00'),
  (7,  'EARN', 27,  27, 'Points earned on purchase #7 (Rs. 2750)',   7,  '2026-10-14 16:40:00'),
  (8,  'EARN', 31,  31, 'Points earned on purchase #8 (Rs. 3100)',   8,  '2026-10-16 14:15:00'),
  (9,  'EARN', 18,  18, 'Points earned on purchase #9 (Rs. 1800)',   9,  '2026-10-18 18:00:00'),
  (10, 'EARN', 15,  15, 'Points earned on purchase #10 (Rs. 1550)', 10,  '2026-10-20 11:50:00'),
  (1,  'EARN', 36,  54, 'Points earned on purchase #11 (Rs. 3600)', 11,  '2026-10-22 15:25:00'),
  (3,  'EARN', 39,  81, 'Points earned on purchase #12 (Rs. 3900)', 12,  '2026-10-24 10:40:00'),
  (5,  'EARN', 38,  83, 'Points earned on purchase #13 (Rs. 3800)', 13,  '2026-10-26 16:15:00'),
  (7,  'EARN', 28,  55, 'Points earned on purchase #14 (Rs. 2850)', 14,  '2026-10-28 13:30:00'),
  (9,  'EARN', 34,  52, 'Points earned on purchase #15 (Rs. 3450)', 15,  '2026-11-01 12:10:00'),
  (11, 'EARN', 32,  32, 'Points earned on purchase #16 (Rs. 3250)', 16,  '2026-11-03 17:20:00'),
  (12, 'EARN', 22,  22, 'Points earned on purchase #17 (Rs. 2200)', 17,  '2026-11-05 14:50:00'),
  (2,  'EARN', 19,  43, 'Points earned on purchase #18 (Rs. 1950)', 18,  '2026-11-08 11:05:00'),
  (4,  'EARN', 21,  33, 'Points earned on purchase #19 (Rs. 2150)', 19,  '2026-11-11 16:30:00'),
  (6,  'EARN', 16,  25, 'Points earned on purchase #20 (Rs. 1650)', 20,  '2026-11-14 10:45:00'),
  (5,  'EARN', 29, 112, 'Points earned on purchase #21 (Rs. 2900)', 21,  '2026-11-18 15:15:00'),
  (8,  'EARN', 23,  54, 'Points earned on purchase #22 (Rs. 2300)', 22,  '2026-11-19 13:40:00'),
  (10, 'EARN', 24,  39, 'Points earned on purchase #23 (Rs. 2450)', 23,  '2026-11-21 18:10:00'),
  (13, 'EARN', 17,  17, 'Points earned on purchase #24 (Rs. 1750)', 24,  '2026-11-24 12:20:00'),
  (14, 'EARN', 19,  19, 'Points earned on purchase #25 (Rs. 1900)', 25,  '2026-11-26 14:10:00'),
  (15, 'EARN', 26,  26, 'Points earned on purchase #26 (Rs. 2650)', 26,  '2026-11-27 17:40:00');

-- 5. Redemptions (5) — every customer has sufficient earned points before redeeming
INSERT INTO redemptions (customer_id, reward_id, points_used, status, redemption_date, notes) VALUES
  (1, 2,  50, 'COMPLETED', '2026-10-25 14:00:00', 'Coffee voucher redeemed'),
  (3, 3,  80, 'COMPLETED', '2026-10-29 18:30:00', 'Pizza night discount'),
  (7, 2,  50, 'COMPLETED', '2026-11-12 19:20:00', 'Coffee voucher redeemed'),
  (5, 4, 100, 'COMPLETED', '2026-11-20 11:15:00', 'Gym day pass redeemed'),
  (9, 2,  50, 'COMPLETED', '2026-11-28 15:10:00', 'Morning coffee voucher');

-- 6. Points Transactions for REDEEM (all balance_after >= 0)
INSERT INTO points_transactions (customer_id, type, points, balance_after, description, redemption_id, created_at) VALUES
  (1, 'REDEEM',  -50,  4, 'Redeemed: Coffee Voucher', 1, '2026-10-25 14:00:00'),
  (3, 'REDEEM',  -80,  1, 'Redeemed: Pizza Discount', 2, '2026-10-29 18:30:00'),
  (7, 'REDEEM',  -50,  5, 'Redeemed: Coffee Voucher', 3, '2026-11-12 19:20:00'),
  (5, 'REDEEM', -100, 12, 'Redeemed: Gym Day Pass',   4, '2026-11-20 11:15:00'),
  (9, 'REDEEM',  -50,  2, 'Redeemed: Coffee Voucher', 5, '2026-11-28 15:10:00');

-- Update reward stock to reflect the 5 redemptions above
UPDATE rewards SET stock = stock - 3 WHERE reward_id = 2;
UPDATE rewards SET stock = stock - 1 WHERE reward_id = 3;
UPDATE rewards SET stock = stock - 1 WHERE reward_id = 4;

-- 7. Admin adjustment examples
INSERT INTO points_transactions (customer_id, type, points, balance_after, description, created_at) VALUES
  (4,  'ADMIN_ADJUSTMENT', 15, 48, 'Festive loyalty bonus',     '2026-11-26 10:00:00'),
  (13, 'ADMIN_ADJUSTMENT', 10, 27, 'Welcome tier bonus points', '2026-11-29 09:45:00');
