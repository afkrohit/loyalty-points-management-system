// routes/rewards.js
const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/rewardController');

router.get('/',      ctrl.getAllRewards);    // GET /api/rewards?active=true
router.get('/:id',   ctrl.getRewardById);   // GET /api/rewards/:id
router.post('/',     ctrl.createReward);    // POST /api/rewards
router.put('/:id',   ctrl.updateReward);    // PUT /api/rewards/:id
router.delete('/:id',ctrl.deleteReward);    // DELETE /api/rewards/:id

module.exports = router;
