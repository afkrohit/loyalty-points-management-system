// ============================================================
// models/purchaseModel.js - SQL queries for purchases
// ============================================================

const db = require('../config/db');

// Get all purchases with customer name
async function getAllPurchases() {
  const [rows] = await db.query(`
    SELECT
      p.purchase_id,
      p.customer_id,
      c.name AS customer_name,
      p.amount,
      p.points_earned,
      p.purchase_date,
      p.notes
    FROM purchases p
    JOIN customers c ON p.customer_id = c.customer_id
    ORDER BY p.purchase_date DESC
  `);
  return rows;
}

// Get purchases for a specific customer
async function getPurchasesByCustomer(customer_id) {
  const [rows] = await db.query(`
    SELECT *
    FROM purchases
    WHERE customer_id = ?
    ORDER BY purchase_date DESC
  `, [customer_id]);
  return rows;
}

// Record a purchase AND credit points as a single atomic transaction
// This means: either BOTH the purchase record AND the points transaction
// are saved together, or NEITHER is saved. No inconsistent state.
async function createPurchase(customer_id, amount, notes) {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    // Calculate points: 1 point per completed Rs. 100
    const points_earned = Math.floor(amount / 100);

    // 1. Insert the purchase record
    const [purchaseResult] = await connection.query(
      `INSERT INTO purchases (customer_id, amount, points_earned, notes)
       VALUES (?, ?, ?, ?)`,
      [customer_id, amount, points_earned, notes || null]
    );
    const purchase_id = purchaseResult.insertId;

    // 2. Get current balance so we can store balance_after
    const [balanceRows] = await connection.query(
      `SELECT COALESCE(SUM(points), 0) AS balance
       FROM points_transactions WHERE customer_id = ?`,
      [customer_id]
    );
    const currentBalance = balanceRows[0].balance;
    const balanceAfter   = currentBalance + points_earned;

    // 3. Insert the points_transaction record (EARN)
    if (points_earned > 0) {
      await connection.query(
        `INSERT INTO points_transactions
           (customer_id, type, points, balance_after, description, purchase_id)
         VALUES (?, 'EARN', ?, ?, ?, ?)`,
        [customer_id, points_earned, balanceAfter,
         `Points earned on purchase of Rs. ${amount}`, purchase_id]
      );
    }

    // All good — commit both records
    await connection.commit();

    return { purchase_id, points_earned, balance_after: balanceAfter };
  } catch (err) {
    // Something failed — rollback so no partial data is saved
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

module.exports = {
  getAllPurchases,
  getPurchasesByCustomer,
  createPurchase
};
