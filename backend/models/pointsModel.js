// ============================================================
// models/pointsModel.js - SQL queries for points transactions
// ============================================================

const db = require('../config/db');

// Get all points transactions with customer name
async function getAllTransactions() {
  const [rows] = await db.query(`
    SELECT
      pt.transaction_id,
      pt.customer_id,
      c.name  AS customer_name,
      pt.type,
      pt.points,
      pt.balance_after,
      pt.description,
      pt.purchase_id,
      pt.redemption_id,
      pt.created_at
    FROM points_transactions pt
    JOIN customers c ON pt.customer_id = c.customer_id
    ORDER BY pt.created_at DESC
    LIMIT 200
  `);
  return rows;
}

// Get all transactions for a specific customer
async function getTransactionsByCustomer(customer_id) {
  const [rows] = await db.query(`
    SELECT
      pt.transaction_id,
      pt.type,
      pt.points,
      pt.balance_after,
      pt.description,
      pt.purchase_id,
      pt.redemption_id,
      pt.created_at
    FROM points_transactions pt
    WHERE pt.customer_id = ?
    ORDER BY pt.created_at DESC
  `, [customer_id]);
  return rows;
}

// Get current balance for a customer
async function getBalance(customer_id) {
  const [rows] = await db.query(`
    SELECT COALESCE(SUM(points), 0) AS balance
    FROM points_transactions
    WHERE customer_id = ?
  `, [customer_id]);
  return rows[0].balance;
}

// Add an admin adjustment (manual points correction)
async function addAdminAdjustment(customer_id, points, description) {
  // Get current balance first
  const currentBalance = await getBalance(customer_id);
  const newBalance = currentBalance + points;

  // Prevent negative balance
  if (newBalance < 0) {
    throw {
      status: 400,
      message: `Cannot deduct ${Math.abs(points)} points. Current balance is only ${currentBalance}.`
    };
  }

  const [result] = await db.query(
    `INSERT INTO points_transactions
       (customer_id, type, points, balance_after, description)
     VALUES (?, 'ADMIN_ADJUSTMENT', ?, ?, ?)`,
    [customer_id, points, newBalance, description]
  );
  return { transaction_id: result.insertId, balance_after: newBalance };
}

module.exports = {
  getAllTransactions,
  getTransactionsByCustomer,
  getBalance,
  addAdminAdjustment
};
