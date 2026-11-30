// ============================================================
// controllers/dashboardController.js
// ============================================================

const db = require('../config/db');

// GET /api/dashboard/stats
async function getStats(req, res, next) {
  try {
    // All stats in a single efficient query
    const [statsRows] = await db.query(`
      SELECT
        (SELECT COUNT(*) FROM customers)                                   AS total_customers,
        (SELECT COUNT(*) FROM purchases)                                   AS total_purchases,
        (SELECT COALESCE(SUM(points_earned), 0) FROM purchases)            AS total_points_earned,
        (SELECT COALESCE(SUM(points_used), 0) FROM redemptions
         WHERE status = 'COMPLETED')                                       AS total_points_redeemed,
        (SELECT COUNT(*) FROM rewards WHERE is_active = 1)                 AS total_active_rewards,
        (SELECT COALESCE(SUM(amount), 0) FROM purchases)                   AS total_purchase_amount
    `);

    // Recent transactions (6 distinct customers — no repeated names on dashboard)
    const [recentRows] = await db.query(`
      SELECT transaction_id, customer_name, type, points, description, created_at
      FROM (
        SELECT
          pt.transaction_id,
          c.name AS customer_name,
          pt.type,
          pt.points,
          pt.description,
          pt.created_at,
          ROW_NUMBER() OVER (PARTITION BY pt.customer_id ORDER BY pt.created_at DESC, pt.transaction_id DESC) AS rn
        FROM points_transactions pt
        JOIN customers c ON pt.customer_id = c.customer_id
      ) ranked
      WHERE rn = 1
      ORDER BY created_at DESC, transaction_id DESC
      LIMIT 6
    `);

    // Recent purchases (6 distinct customers — no repeated names on dashboard)
    const [recentPurchases] = await db.query(`
      SELECT purchase_id, customer_name, amount, points_earned, purchase_date
      FROM (
        SELECT
          p.purchase_id,
          c.name AS customer_name,
          p.amount,
          p.points_earned,
          p.purchase_date,
          ROW_NUMBER() OVER (PARTITION BY p.customer_id ORDER BY p.purchase_date DESC, p.purchase_id DESC) AS rn
        FROM purchases p
        JOIN customers c ON p.customer_id = c.customer_id
      ) ranked
      WHERE rn = 1
      ORDER BY purchase_date DESC, purchase_id DESC
      LIMIT 6
    `);

    res.json({
      success: true,
      data: {
        stats:           statsRows[0],
        recentTransactions: recentRows,
        recentPurchases
      }
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getStats };
