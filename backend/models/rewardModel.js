// ============================================================
// models/rewardModel.js - SQL queries for rewards
// ============================================================

const db = require('../config/db');

// Get all rewards
async function getAllRewards(activeOnly = false) {
  let sql = `SELECT * FROM rewards`;
  if (activeOnly) sql += ` WHERE is_active = 1`;
  sql += ` ORDER BY points_required ASC`;
  const [rows] = await db.query(sql);
  return rows;
}

// Get a single reward by ID
async function getRewardById(reward_id) {
  const [rows] = await db.query(
    `SELECT * FROM rewards WHERE reward_id = ?`,
    [reward_id]
  );
  return rows[0] || null;
}

// Create a new reward
async function createReward(name, description, points_required, stock) {
  const [result] = await db.query(
    `INSERT INTO rewards (name, description, points_required, stock)
     VALUES (?, ?, ?, ?)`,
    [name, description || null, points_required, stock]
  );
  return result.insertId;
}

// Update an existing reward
async function updateReward(reward_id, name, description, points_required, stock, is_active) {
  const [result] = await db.query(
    `UPDATE rewards
     SET name = ?, description = ?, points_required = ?, stock = ?, is_active = ?
     WHERE reward_id = ?`,
    [name, description || null, points_required, stock, is_active, reward_id]
  );
  return result.affectedRows;
}

// Delete a reward (only if no redemptions reference it)
async function deleteReward(reward_id) {
  const [result] = await db.query(
    `DELETE FROM rewards WHERE reward_id = ?`,
    [reward_id]
  );
  return result.affectedRows;
}

module.exports = {
  getAllRewards,
  getRewardById,
  createReward,
  updateReward,
  deleteReward
};
