// grant-admin.js - Run this script to grant admin access
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

// Import User model
const User = require('./models/User');

async function grantAdminAccess() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Find user by email (change this to your email)
    const userEmail = 'arp@gmail.com'; // Change this to your actual email
    const user = await User.findOne({ email: userEmail });

    if (!user) {
      console.log('❌ User not found with email:', userEmail);
      console.log('Available users:');
      const allUsers = await User.find({}, 'username email isAdmin');
      allUsers.forEach(u => {
        console.log(`  - ${u.username} (${u.email}) - Admin: ${u.isAdmin}`);
      });
      return;
    }

    // Grant admin access
    user.isAdmin = true;
    await user.save();

    console.log('✅ Admin access granted successfully!');
    console.log(`👤 User: ${user.username} (${user.email})`);
    console.log('🔐 Admin Status: true');

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
  }
}

// Run the script
grantAdminAccess();