// ============================================================
// models/redemptionModel.js - SQL queries for redemptions
// ============================================================

const db = require('../config/db');

// Get all redemptions with customer and reward names
async function getAllRedemptions() {
  const [rows] = await db.query(`
    SELECT
      r.redemption_id,
      r.customer_id,
      c.name  AS customer_name,
      r.reward_id,
      rw.name AS reward_name,
      r.points_used,
      r.status,
      r.redemption_date,
      r.notes
    FROM redemptions r
    JOIN customers c ON r.customer_id = c.customer_id
    JOIN rewards rw  ON r.reward_id   = rw.reward_id
    ORDER BY r.redemption_date DESC
  `);
  return rows;
}

// Get redemptions for a specific customer
async function getRedemptionsByCustomer(customer_id) {
  const [rows] = await db.query(`
    SELECT
      r.redemption_id,
      rw.name AS reward_name,
      r.points_used,
      r.status,
      r.redemption_date
    FROM redemptions r
    JOIN rewards rw ON r.reward_id = rw.reward_id
    WHERE r.customer_id = ?
    ORDER BY r.redemption_date DESC
  `, [customer_id]);
  return rows;
}

// Redeem a reward - uses a database transaction to ensure:
//   1. Customer has enough points
//   2. Reward has enough stock
//   3. Redemption record is created
//   4. Points are deducted (points_transaction inserted)
//   5. Reward stock is reduced
// All 5 steps succeed together or none are saved.
async function createRedemption(customer_id, reward_id, notes) {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    // --- Step 1: Fetch current customer points balance (ledger SUM) ---
    const [balanceRows] = await connection.query(
      `SELECT COALESCE(SUM(points), 0) AS balance
       FROM points_transactions WHERE customer_id = ?`,
      [customer_id]
    );
    const currentBalance = balanceRows[0].balance;

    // --- Step 2: Fetch the reward details ---
    const [rewardRows] = await connection.query(
      `SELECT * FROM rewards WHERE reward_id = ? FOR UPDATE`,
      // FOR UPDATE locks the row so no two users can redeem at the same time
      [reward_id]
    );

    if (rewardRows.length === 0) {
      throw { status: 404, message: 'Reward not found.' };
    }

    const reward = rewardRows[0];

    if (!reward.is_active) {
      throw { status: 400, message: 'This reward is not currently active.' };
    }

    // --- Step 3: Validate points ---
    if (currentBalance < reward.points_required) {
      throw {
        status: 400,
        message: `Insufficient points. You need ${reward.points_required} points but only have ${currentBalance}.`
      };
    }

    // --- Step 4: Validate stock ---
    if (reward.stock <= 0) {
      throw { status: 400, message: 'This reward is out of stock.' };
    }

    // --- Step 5: Insert redemption record ---
    const [redemptionResult] = await connection.query(
      `INSERT INTO redemptions (customer_id, reward_id, points_used, status, notes)
       VALUES (?, ?, ?, 'COMPLETED', ?)`,
      [customer_id, reward_id, reward.points_required, notes || null]
    );
    const redemption_id = redemptionResult.insertId;

    // --- Step 6: Deduct points (insert a negative points_transaction) ---
    const balanceAfter = currentBalance - reward.points_required;
    await connection.query(
      `INSERT INTO points_transactions
         (customer_id, type, points, balance_after, description, redemption_id)
       VALUES (?, 'REDEEM', ?, ?, ?, ?)`,
      [customer_id, -reward.points_required, balanceAfter,
       `Redeemed: ${reward.name}`, redemption_id]
    );

    // --- Step 7: Reduce reward stock by 1 ---
    await connection.query(
      `UPDATE rewards SET stock = stock - 1 WHERE reward_id = ?`,
      [reward_id]
    );

    // All good — commit
    await connection.commit();

    return {
      redemption_id,
      reward_name:   reward.name,
      points_used:   reward.points_required,
      balance_after: balanceAfter
    };
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

module.exports = {
  getAllRedemptions,
  getRedemptionsByCustomer,
  createRedemption
};
