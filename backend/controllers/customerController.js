// ============================================================
// controllers/customerController.js
// ============================================================

const customerModel = require('../models/customerModel');

// GET /api/customers  or  GET /api/customers?search=keyword
async function getAllCustomers(req, res, next) {
  try {
    const { search } = req.query;
    const customers = search
      ? await customerModel.searchCustomers(search)
      : await customerModel.getAllCustomers();
    res.json({ success: true, data: customers });
  } catch (err) {
    next(err);
  }
}

// GET /api/customers/:id
async function getCustomerById(req, res, next) {
  try {
    const customer = await customerModel.getCustomerById(req.params.id);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found.' });
    }
    res.json({ success: true, data: customer });
  } catch (err) {
    next(err);
  }
}

// POST /api/customers
async function createCustomer(req, res, next) {
  try {
    const { name, email, phone } = req.body;

    // Basic validation
    if (!name || !email || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Name, email and phone are required.'
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, message: 'Invalid email format.' });
    }

    if (phone.replace(/\D/g, '').length < 10) {
      return res.status(400).json({ success: false, message: 'Phone must be at least 10 digits.' });
    }

    const id = await customerModel.createCustomer(name.trim(), email.trim().toLowerCase(), phone.trim());
    const newCustomer = await customerModel.getCustomerById(id);
    res.status(201).json({ success: true, message: 'Customer added successfully.', data: newCustomer });
  } catch (err) {
    next(err);
  }
}

// PUT /api/customers/:id
async function updateCustomer(req, res, next) {
  try {
    const { name, email, phone } = req.body;
    const { id } = req.params;

    if (!name || !email || !phone) {
      return res.status(400).json({ success: false, message: 'Name, email and phone are required.' });
    }

    const existing = await customerModel.getCustomerById(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Customer not found.' });
    }

    await customerModel.updateCustomer(id, name.trim(), email.trim().toLowerCase(), phone.trim());
    const updated = await customerModel.getCustomerById(id);
    res.json({ success: true, message: 'Customer updated successfully.', data: updated });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/customers/:id
async function deleteCustomer(req, res, next) {
  try {
    const existing = await customerModel.getCustomerById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Customer not found.' });
    }

    await customerModel.deleteCustomer(req.params.id);
    res.json({ success: true, message: 'Customer deleted successfully.' });
  } catch (err) {
    next(err);
  }
}

// GET /api/customers/:id/balance
async function getPointsBalance(req, res, next) {
  try {
    const balance = await customerModel.getPointsBalance(req.params.id);
    res.json({ success: true, data: { balance } });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAllCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  getPointsBalance
};
