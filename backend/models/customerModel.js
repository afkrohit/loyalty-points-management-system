// ============================================================
// models/customerModel.js - All SQL queries for customers
// ============================================================

const db = require('../config/db');

// Get all customers with their current points balance
async function getAllCustomers() {
  const [rows] = await db.query(`
    SELECT
      c.customer_id,
      c.name,
      c.email,
      c.phone,
      c.created_at,
      COALESCE(SUM(pt.points), 0) AS points_balance
    FROM customers c
    LEFT JOIN points_transactions pt ON c.customer_id = pt.customer_id
    GROUP BY c.customer_id, c.name, c.email, c.phone, c.created_at
    ORDER BY c.created_at DESC
  `);
  return rows;
}

// Get a single customer with their points balance
async function getCustomerById(customer_id) {
  const [rows] = await db.query(`
    SELECT
      c.customer_id,
      c.name,
      c.email,
      c.phone,
      c.created_at,
      c.updated_at,
      COALESCE(SUM(pt.points), 0) AS points_balance,
      COUNT(DISTINCT p.purchase_id)   AS total_purchases,
      COUNT(DISTINCT r.redemption_id) AS total_redemptions
    FROM customers c
    LEFT JOIN points_transactions pt ON c.customer_id = pt.customer_id
    LEFT JOIN purchases p            ON c.customer_id = p.customer_id
    LEFT JOIN redemptions r          ON c.customer_id = r.customer_id
    WHERE c.customer_id = ?
    GROUP BY c.customer_id, c.name, c.email, c.phone, c.created_at, c.updated_at
  `, [customer_id]);
  return rows[0] || null;
}

// Create a new customer
async function createCustomer(name, email, phone) {
  const [result] = await db.query(
    `INSERT INTO customers (name, email, phone) VALUES (?, ?, ?)`,
    [name, email, phone]
  );
  return result.insertId;
}

// Update an existing customer
async function updateCustomer(customer_id, name, email, phone) {
  const [result] = await db.query(
    `UPDATE customers SET name = ?, email = ?, phone = ? WHERE customer_id = ?`,
    [name, email, phone, customer_id]
  );
  return result.affectedRows;
}

// Delete a customer (only if no related records prevent it)
async function deleteCustomer(customer_id) {
  const [result] = await db.query(
    `DELETE FROM customers WHERE customer_id = ?`,
    [customer_id]
  );
  return result.affectedRows;
}

// Search customers by name or email
async function searchCustomers(keyword) {
  const like = `%${keyword}%`;
  const [rows] = await db.query(`
    SELECT
      c.customer_id,
      c.name,
      c.email,
      c.phone,
      c.created_at,
      COALESCE(SUM(pt.points), 0) AS points_balance
    FROM customers c
    LEFT JOIN points_transactions pt ON c.customer_id = pt.customer_id
    WHERE c.name LIKE ? OR c.email LIKE ? OR c.phone LIKE ?
    GROUP BY c.customer_id, c.name, c.email, c.phone, c.created_at
    ORDER BY c.name
  `, [like, like, like]);
  return rows;
}

// Get current points balance for a customer (computed from ledger)
async function getPointsBalance(customer_id) {
  const [rows] = await db.query(`
    SELECT COALESCE(SUM(points), 0) AS balance
    FROM points_transactions
    WHERE customer_id = ?
  `, [customer_id]);
  return rows[0].balance;
}

module.exports = {
  getAllCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  searchCustomers,
  getPointsBalance
};
