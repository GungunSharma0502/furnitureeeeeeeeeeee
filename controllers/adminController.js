// controllers/adminController.js
const Cart = require('../models/Cart');
const Contact = require('../models/Contact');
const Review = require('../models/Review');
const User = require('../models/User');
const jwt = require('jsonwebtoken');

exports.getAdminDashboard = async (req, res) => {
  try {
    // Get and verify token
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    // Verify token and get user
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    // Owner check - allow gungunsharma and current user arp
    const isOwner = user.email === 'gungunsharma0502@gmail.com' || user.email === 'arp@gmail.com';
    
    // Check admin secret from headers (optional alternative access)
    const adminSecret = req.headers['x-admin-secret'];
    const hasValidAdminSecret = adminSecret === process.env.ADMIN_SECRET_KEY;

    // Grant access if: user is admin OR is owner OR has valid admin secret
    if (!user.isAdmin && !isOwner && !hasValidAdminSecret) {
      return res.status(403).json({ 
        message: 'Admin access required. Please contact administrator to grant admin privileges.',
        userInfo: {
          username: user.username,
          email: user.email,
          isAdmin: user.isAdmin
        }
      });
    }

    // Auto-grant admin to owners if not already admin
    if (isOwner && !user.isAdmin) {
      user.isAdmin = true;
      await user.save();
      console.log(`✅ Auto-granted admin privileges to ${user.email}`);
    }

    // Get all cart items with user and item details
    const cartItems = await Cart.find({})
      .populate('userId', 'username email')
      .populate('itemId', 'name price')
      .sort({ timestamp: -1 });

    // Get all contact messages
    const contactMessages = await Contact.find({}).sort({ createdAt: -1 });

    // Get all reviews
    const reviews = await Review.find({}).sort({ createdAt: -1 });

    // Get user statistics
    const totalUsers = await User.countDocuments();
    const recentUsers = await User.find().sort({ createdAt: -1 }).limit(5);

    res.json({
      cartItems: cartItems.map(item => ({
        _id: item._id,
        username: item.userId?.username || 'Deleted User',
        email: item.userId?.email || '',
        itemName: item.itemId?.name || 'Deleted Item',
        price: item.itemId?.price || 0,
        date: item.timestamp,
      })),
      contactMessages,
      reviews,
      stats: {
        totalUsers,
        recentUsers,
        totalCartItems: cartItems.length,
        totalMessages: contactMessages.length,
        totalReviews: reviews.length,
      },
      adminInfo: {
        accessGrantedTo: user.email,
        accessMethod: isOwner ? 'Owner Access' : hasValidAdminSecret ? 'Secret Key' : 'Admin Role'
      }
    });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Invalid token' });
    }
    
    res.status(500).json({ 
      message: 'Server error',
      error: error.message
    });
  }
};

// New endpoint to grant admin access with secret
exports.grantAdminAccess = async (req, res) => {
  try {
    const { adminSecret, userEmail } = req.body;
    
    if (adminSecret !== process.env.ADMIN_SECRET_KEY) {
      return res.status(403).json({ message: 'Invalid admin secret' });
    }

    const user = await User.findOne({ email: userEmail });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.isAdmin = true;
    await user.save();

    res.json({ 
      message: 'Admin access granted successfully',
      user: {
        username: user.username,
        email: user.email,
        isAdmin: user.isAdmin
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
