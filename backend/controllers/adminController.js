const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Order = require('../models/Order');
const Product = require('../models/Product');

// @desc    Get Admin Dashboard Stats
// @route   GET /api/admin/stats
// @access  Private/Admin
const getAdminStats = asyncHandler(async (req, res) => {
  const usersCount = await User.countDocuments({});
  const productsCount = await Product.countDocuments({});
  const ordersCount = await Order.countDocuments({});
  
  // Calculate total revenue from paid orders
  const paidOrders = await Order.find({ isPaid: true });
  const totalRevenue = paidOrders.reduce((acc, order) => acc + order.totalPrice, 0);

  // Recent 5 orders
  const recentOrders = await Order.find({})
    .sort({ createdAt: -1 })
    .limit(5)
    .populate('user', 'name');

  res.json({
    usersCount,
    productsCount,
    ordersCount,
    totalRevenue: totalRevenue.toFixed(2),
    recentOrders
  });
});

module.exports = {
  getAdminStats,
};
