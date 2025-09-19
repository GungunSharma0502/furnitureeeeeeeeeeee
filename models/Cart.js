const mongoose = require("mongoose");

const cartSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  itemId: { type: mongoose.Schema.Types.ObjectId, ref: "Item" },
  timestamp: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Cart", cartSchema);
