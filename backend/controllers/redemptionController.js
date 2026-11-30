// ============================================================
// controllers/redemptionController.js
// ============================================================

const redemptionModel = require('../models/redemptionModel');
const customerModel   = require('../models/customerModel');
const rewardModel     = require('../models/rewardModel');

// GET /api/redemptions
async function getAllRedemptions(req, res, next) {
  try {
    const redemptions = await redemptionModel.getAllRedemptions();
    res.json({ success: true, data: redemptions });
  } catch (err) {
    next(err);
  }
}

// GET /api/redemptions/customer/:customerId
async function getRedemptionsByCustomer(req, res, next) {
  try {
    const redemptions = await redemptionModel.getRedemptionsByCustomer(req.params.customerId);
    res.json({ success: true, data: redemptions });
  } catch (err) {
    next(err);
  }
}

// POST /api/redemptions
async function createRedemption(req, res, next) {
  try {
    const { customer_id, reward_id, notes } = req.body;

    if (!customer_id || !reward_id) {
      return res.status(400).json({ success: false, message: 'Customer ID and Reward ID are required.' });
    }

    // Verify customer exists
    const customer = await customerModel.getCustomerById(customer_id);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found.' });
    }

    // Verify reward exists
    const reward = await rewardModel.getRewardById(reward_id);
    if (!reward) {
      return res.status(404).json({ success: false, message: 'Reward not found.' });
    }

    // createRedemption handles all validations (points, stock) and uses a DB transaction
    const result = await redemptionModel.createRedemption(customer_id, reward_id, notes);

    res.status(201).json({
      success: true,
      message: `Successfully redeemed "${result.reward_name}" for ${result.points_used} points!`,
      data: result
    });
  } catch (err) {
    // Pass custom errors (insufficient points, out of stock) with their status codes
    if (err.status) {
      return res.status(err.status).json({ success: false, message: err.message });
    }
    next(err);
  }
}

module.exports = { getAllRedemptions, getRedemptionsByCustomer, createRedemption };
