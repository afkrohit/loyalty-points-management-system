// ============================================================
// controllers/pointsController.js
// ============================================================

const pointsModel = require('../models/pointsModel');
const customerModel = require('../models/customerModel');

// GET /api/points
async function getAllTransactions(req, res, next) {
  try {
    const transactions = await pointsModel.getAllTransactions();
    res.json({ success: true, data: transactions });
  } catch (err) {
    next(err);
  }
}

// GET /api/points/customer/:customerId
async function getTransactionsByCustomer(req, res, next) {
  try {
    const transactions = await pointsModel.getTransactionsByCustomer(req.params.customerId);
    const balance      = await pointsModel.getBalance(req.params.customerId);
    res.json({ success: true, data: { transactions, balance } });
  } catch (err) {
    next(err);
  }
}

// POST /api/points/adjust  (admin adjustment)
async function addAdjustment(req, res, next) {
  try {
    const { customer_id, points, description } = req.body;

    if (!customer_id || points === undefined || !description) {
      return res.status(400).json({
        success: false,
        message: 'customer_id, points and description are required.'
      });
    }

    const customer = await customerModel.getCustomerById(customer_id);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found.' });
    }

    const result = await pointsModel.addAdminAdjustment(customer_id, parseInt(points), description);
    res.status(201).json({
      success: true,
      message: 'Points adjustment applied.',
      data: result
    });
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ success: false, message: err.message });
    }
    next(err);
  }
}

module.exports = { getAllTransactions, getTransactionsByCustomer, addAdjustment };
