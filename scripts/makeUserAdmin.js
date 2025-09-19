// scripts/makeUserAdmin.js
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const userSchema = new mongoose.Schema({
    username: String,
    email: String,
    password: String,
    isAdmin: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

const makeUserAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('Connected to MongoDB');

    // Update the specific user to admin
    const result = await User.updateOne(
      { email: 'arp@gmail.com' }, // Your current logged-in user
      { $set: { isAdmin: true } }
    );

    if (result.matchedCount > 0) {
      console.log('✅ Successfully granted admin privileges to arp@gmail.com');
      console.log('You can now access the admin dashboard!');
    } else {
      console.log('❌ User with email arp@gmail.com not found');
    }

    // Also create a dedicated admin user for gungunsharma
    const adminExists = await User.findOne({ email: 'gungunsharma0502@gmail.com' });
    
    if (!adminExists) {
      const bcrypt = require('bcrypt');
      const hashedPassword = await bcrypt.hash('GungunAdmin2025!', 10);
      
      const newAdmin = new User({
        username: 'gungunsharma',
        email: 'gungunsharma0502@gmail.com',
        password: hashedPassword,
        isAdmin: true
      });

      await newAdmin.save();
      console.log('✅ Created dedicated admin account for gungunsharma0502@gmail.com');
      console.log('Password: GungunAdmin2025!');
    } else {
      // Make sure existing gungunsharma account is admin
      await User.updateOne(
        { email: 'gungunsharma0502@gmail.com' },
        { $set: { isAdmin: true } }
      );
      console.log('✅ Ensured gungunsharma0502@gmail.com has admin privileges');
    }

    mongoose.connection.close();
  } catch (error) {
    console.error('❌ Error:', error);
    mongoose.connection.close();
  }
};

makeUserAdmin();