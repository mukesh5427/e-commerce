const asyncHandler = require('express-async-handler');
const GroupDeal = require('../models/GroupDeal');
const Product = require('../models/Product');

// @desc    Create a new group deal room
// @route   POST /api/groupdeals
// @access  Private
const createDealRoom = asyncHandler(async (req, res) => {
  const { productId, roomName, maxParticipants, expiresAt } = req.body;

  const product = await Product.findById(productId);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const dealExists = await GroupDeal.findOne({ roomName });
  if (dealExists) {
    res.status(400);
    throw new Error('Room name already taken, please choose another');
  }

  const groupDeal = new GroupDeal({
    product: productId,
    roomName,
    maxParticipants,
    expiresAt,
    participants: [{ user: req.user._id }], // Creator auto-joins
  });

  const createdDeal = await groupDeal.save();
  res.status(201).json(createdDeal);
});

// @desc    Get all active group deals
// @route   GET /api/groupdeals
// @access  Public
const getActiveDeals = asyncHandler(async (req, res) => {
  const deals = await GroupDeal.find({
    isActive: true,
    expiresAt: { $gt: Date.now() },
  }).populate('product', 'name image price');
  
  res.json(deals);
});

// @desc    Get group deal by ID
// @route   GET /api/groupdeals/:id
// @access  Public
const getDealById = asyncHandler(async (req, res) => {
  const deal = await GroupDeal.findById(req.params.id)
    .populate('product', 'name image price description')
    .populate('participants.user', 'name');

  if (deal) {
    res.json(deal);
  } else {
    res.status(404);
    throw new Error('Group deal not found');
  }
});

// @desc    Join a group deal
// @route   POST /api/groupdeals/:id/join
// @access  Private
const joinDeal = asyncHandler(async (req, res) => {
  const deal = await GroupDeal.findById(req.params.id);

  if (!deal) {
    res.status(404);
    throw new Error('Group deal not found');
  }

  if (!deal.isActive || deal.expiresAt < Date.now()) {
    res.status(400);
    throw new Error('This deal has expired or is inactive');
  }

  // Check if user is already a participant
  const isParticipant = deal.participants.find(
    (p) => p.user.toString() === req.user._id.toString()
  );

  if (isParticipant) {
    res.status(400);
    throw new Error('You have already joined this deal');
  }

  if (deal.participants.length >= deal.maxParticipants) {
    res.status(400);
    throw new Error('This group deal is full');
  }

  deal.participants.push({ user: req.user._id });

  await deal.save();
  res.json({ message: 'Successfully joined the group deal!', deal });
});

module.exports = {
  createDealRoom,
  getActiveDeals,
  getDealById,
  joinDeal,
};
