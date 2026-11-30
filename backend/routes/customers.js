// routes/customers.js
const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/customerController');

router.get('/',           ctrl.getAllCustomers);    // GET /api/customers?search=
router.get('/:id',        ctrl.getCustomerById);   // GET /api/customers/:id
router.post('/',          ctrl.createCustomer);    // POST /api/customers
router.put('/:id',        ctrl.updateCustomer);    // PUT /api/customers/:id
router.delete('/:id',     ctrl.deleteCustomer);    // DELETE /api/customers/:id
router.get('/:id/balance',ctrl.getPointsBalance);  // GET /api/customers/:id/balance

module.exports = router;
