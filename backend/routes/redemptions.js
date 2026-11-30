// routes/redemptions.js
const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/redemptionController');

router.get('/',                     ctrl.getAllRedemptions);          // GET /api/redemptions
router.get('/customer/:customerId', ctrl.getRedemptionsByCustomer);  // GET /api/redemptions/customer/:id
router.post('/',                    ctrl.createRedemption);          // POST /api/redemptions

module.exports = router;
