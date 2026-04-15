const express = require('express');
const router = express.Router();
const {
  getMessagesByRoom,
  saveMessage,
} = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

router.route('/').post(protect, saveMessage);
router.route('/:room').get(protect, getMessagesByRoom);

module.exports = router;
