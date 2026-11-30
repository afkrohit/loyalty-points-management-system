// ============================================================
// controllers/rewardController.js
// ============================================================

const rewardModel = require('../models/rewardModel');

// GET /api/rewards?active=true
async function getAllRewards(req, res, next) {
  try {
    const activeOnly = req.query.active === 'true';
    const rewards = await rewardModel.getAllRewards(activeOnly);
    res.json({ success: true, data: rewards });
  } catch (err) {
    next(err);
  }
}

// GET /api/rewards/:id
async function getRewardById(req, res, next) {
  try {
    const reward = await rewardModel.getRewardById(req.params.id);
    if (!reward) return res.status(404).json({ success: false, message: 'Reward not found.' });
    res.json({ success: true, data: reward });
  } catch (err) {
    next(err);
  }
}

// POST /api/rewards
async function createReward(req, res, next) {
  try {
    const { name, description, points_required, stock } = req.body;

    if (!name || !points_required) {
      return res.status(400).json({ success: false, message: 'Name and points_required are required.' });
    }
    if (parseInt(points_required) <= 0) {
      return res.status(400).json({ success: false, message: 'Points required must be greater than 0.' });
    }
    if (parseInt(stock) < 0) {
      return res.status(400).json({ success: false, message: 'Stock cannot be negative.' });
    }

    const id = await rewardModel.createReward(
      name.trim(), description, parseInt(points_required), parseInt(stock) || 0
    );
    const reward = await rewardModel.getRewardById(id);
    res.status(201).json({ success: true, message: 'Reward created successfully.', data: reward });
  } catch (err) {
    next(err);
  }
}

// PUT /api/rewards/:id
async function updateReward(req, res, next) {
  try {
    const { name, description, points_required, stock, is_active } = req.body;

    if (!name || points_required === undefined) {
      return res.status(400).json({ success: false, message: 'Name and points_required are required.' });
    }

    const existing = await rewardModel.getRewardById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Reward not found.' });

    await rewardModel.updateReward(
      req.params.id, name.trim(), description,
      parseInt(points_required), parseInt(stock),
      is_active !== undefined ? is_active : existing.is_active
    );
    const updated = await rewardModel.getRewardById(req.params.id);
    res.json({ success: true, message: 'Reward updated successfully.', data: updated });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/rewards/:id
async function deleteReward(req, res, next) {
  try {
    const existing = await rewardModel.getRewardById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Reward not found.' });

    await rewardModel.deleteReward(req.params.id);
    res.json({ success: true, message: 'Reward deleted successfully.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAllRewards, getRewardById, createReward, updateReward, deleteReward };
