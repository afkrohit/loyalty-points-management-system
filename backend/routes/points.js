// routes/points.js
const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/pointsController');

router.get('/',                     ctrl.getAllTransactions);         // GET /api/points
router.get('/customer/:customerId', ctrl.getTransactionsByCustomer); // GET /api/points/customer/:id
router.post('/adjust',              ctrl.addAdjustment);             // POST /api/points/adjust

module.exports = router;
