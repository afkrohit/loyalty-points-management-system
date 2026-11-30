// ============================================================
// controllers/purchaseController.js
// ============================================================

const purchaseModel = require('../models/purchaseModel');
const customerModel = require('../models/customerModel');

// GET /api/purchases
async function getAllPurchases(req, res, next) {
  try {
    const purchases = await purchaseModel.getAllPurchases();
    res.json({ success: true, data: purchases });
  } catch (err) {
    next(err);
  }
}

// GET /api/purchases/customer/:customerId
async function getPurchasesByCustomer(req, res, next) {
  try {
    const purchases = await purchaseModel.getPurchasesByCustomer(req.params.customerId);
    res.json({ success: true, data: purchases });
  } catch (err) {
    next(err);
  }
}

// POST /api/purchases
async function createPurchase(req, res, next) {
  try {
    const { customer_id, amount, notes } = req.body;

    if (!customer_id || !amount) {
      return res.status(400).json({ success: false, message: 'Customer ID and amount are required.' });
    }

    if (isNaN(amount) || parseFloat(amount) <= 0) {
      return res.status(400).json({ success: false, message: 'Amount must be a positive number.' });
    }

    // Verify customer exists
    const customer = await customerModel.getCustomerById(customer_id);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found.' });
    }

    const result = await purchaseModel.createPurchase(customer_id, parseFloat(amount), notes);

    res.status(201).json({
      success: true,
      message: `Purchase recorded. ${result.points_earned} points earned!`,
      data: result
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAllPurchases, getPurchasesByCustomer, createPurchase };
