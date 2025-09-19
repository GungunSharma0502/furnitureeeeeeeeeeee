// models/User.js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: String,
    email: String,
    password: String,
    isAdmin: { type: Boolean, default: false }, // Add this line
    createdAt: { type: Date, default: Date.now } // Add this line
});

module.exports = mongoose.model('User', userSchema);