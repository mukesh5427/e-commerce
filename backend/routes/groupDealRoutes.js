const express = require('express');
const router = express.Router();
const {
  createDealRoom,
  getActiveDeals,
  getDealById,
  joinDeal,
} = require('../controllers/groupDealController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/').get(getActiveDeals).post(protect, admin, createDealRoom);
router.route('/:id').get(getDealById);
router.route('/:id/join').post(protect, joinDeal);

module.exports = router;
