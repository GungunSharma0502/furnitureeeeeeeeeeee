const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema({
  name: String,
  price: Number,
  stock: { type: Number, default: 5 },
  imageUrl: String,
});

module.exports = mongoose.model("Item", itemSchema);
