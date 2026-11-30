// routes/purchases.js
const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/purchaseController');

router.get('/',                        ctrl.getAllPurchases);           // GET /api/purchases
router.get('/customer/:customerId',    ctrl.getPurchasesByCustomer);   // GET /api/purchases/customer/:id
router.post('/',                       ctrl.createPurchase);           // POST /api/purchases

module.exports = router;
