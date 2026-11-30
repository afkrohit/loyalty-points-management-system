-- ============================================================
-- loyalty_ddl_import.sql
-- Oracle SQL Developer Data Modeler — DDL Import File
-- Purpose: Import this into the Data Modeler Relational Model
--          via File > Import > DDL File to auto-generate the
--          relational diagram.
-- Database: MySQL 8  (use MySQL physical target when available;
--           see physical_model.md for the Oracle-platform note)
-- ============================================================

-- TABLE 1: customers
CREATE TABLE customers (
    customer_id   INT            NOT NULL AUTO_INCREMENT,
    name          VARCHAR(100)   NOT NULL,
    email         VARCHAR(150)   NOT NULL,
    phone         VARCHAR(15)    NOT NULL,
    created_at    DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP
                                          ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT pk_customers      PRIMARY KEY (customer_id),
    CONSTRAINT uq_customer_email UNIQUE (email),
    CONSTRAINT uq_customer_phone UNIQUE (phone)
);

-- TABLE 2: rewards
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
    CONSTRAINT pk_rewards          PRIMARY KEY (reward_id),
    CONSTRAINT chk_points_required CHECK (points_required > 0),
    CONSTRAINT chk_reward_stock    CHECK (stock >= 0)
);

-- TABLE 3: purchases
CREATE TABLE purchases (
    purchase_id    INT             NOT NULL AUTO_INCREMENT,
    customer_id    INT             NOT NULL,
    amount         DECIMAL(10, 2)  NOT NULL,
    points_earned  INT             NOT NULL DEFAULT 0,
    purchase_date  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    notes          VARCHAR(255),
    CONSTRAINT pk_purchases         PRIMARY KEY (purchase_id),
    CONSTRAINT fk_purchase_customer FOREIGN KEY (customer_id)
                                    REFERENCES customers (customer_id),
    CONSTRAINT chk_purchase_amount  CHECK (amount > 0)
);

-- TABLE 4: redemptions
CREATE TABLE redemptions (
    redemption_id    INT          NOT NULL AUTO_INCREMENT,
    customer_id      INT          NOT NULL,
    reward_id        INT          NOT NULL,
    points_used      INT          NOT NULL,
    status           VARCHAR(20)  NOT NULL DEFAULT 'COMPLETED',
    redemption_date  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    notes            VARCHAR(255),
    CONSTRAINT pk_redemptions          PRIMARY KEY (redemption_id),
    CONSTRAINT fk_redemption_customer  FOREIGN KEY (customer_id)
                                       REFERENCES customers (customer_id),
    CONSTRAINT fk_redemption_reward    FOREIGN KEY (reward_id)
                                       REFERENCES rewards (reward_id),
    CONSTRAINT chk_redemption_points   CHECK (points_used > 0)
);

-- TABLE 5: points_transactions
CREATE TABLE points_transactions (
    transaction_id   INT          NOT NULL AUTO_INCREMENT,
    customer_id      INT          NOT NULL,
    type             VARCHAR(20)  NOT NULL,
    points           INT          NOT NULL,
    balance_after    INT          NOT NULL,
    description      VARCHAR(255) NOT NULL,
    purchase_id      INT          NULL,
    redemption_id    INT          NULL,
    created_at       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pk_points_transactions PRIMARY KEY (transaction_id),
    CONSTRAINT fk_pt_customer         FOREIGN KEY (customer_id)
                                      REFERENCES customers (customer_id),
    CONSTRAINT fk_pt_purchase         FOREIGN KEY (purchase_id)
                                      REFERENCES purchases (purchase_id),
    CONSTRAINT fk_pt_redemption       FOREIGN KEY (redemption_id)
                                      REFERENCES redemptions (redemption_id)
);
