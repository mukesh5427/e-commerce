const asyncHandler = require('express-async-handler');
const Message = require('../models/Message');

// @desc    Get messages for a specific room
// @route   GET /api/chat/:room
// @access  Private
const getMessagesByRoom = asyncHandler(async (req, res) => {
  const messages = await Message.find({ room: req.params.room })
    .sort({ createdAt: 1 })
    .populate('sender', 'name');

  res.json(messages);
});

// @desc    Save a new message
// @route   POST /api/chat
// @access  Private
const saveMessage = asyncHandler(async (req, res) => {
  const { room, text } = req.body;

  const msg = new Message({
    room,
    sender: req.user._id,
    senderName: req.user.name,
    text,
  });

  const createdMessage = await msg.save();
  res.status(201).json(createdMessage);
});

module.exports = {
  getMessagesByRoom,
  saveMessage,
};
