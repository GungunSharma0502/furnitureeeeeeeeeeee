const Cart = require("../models/Cart");
const Item = require("../models/ItemModel");
const jwt = require("jsonwebtoken");

exports.addToCart = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ message: "Not authorized" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.id;
    const { itemId } = req.body;

    if (!itemId) return res.status(400).json({ message: "Item ID is required" });

    const item = await Item.findById(itemId);
    if (!item || item.stock <= 0) {
      return res.status(400).json({ message: "Item out of stock" });
    }

    await Cart.create({ userId, itemId });
    item.stock -= 1;
    await item.save();

    res.json({ message: "Item added to cart" });
  } catch (error) {
    console.error("Add to cart error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getCartDashboard = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ message: "Not authorized" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.id;

    const data = await Cart.find({ userId })
      .populate("userId", "username")
      .populate("itemId", "name price");

    const result = data.map((c) => ({
      _id: c._id,
      username: c.userId?.username || "Unknown User",
      itemName: c.itemId?.name || "Unknown Item",
      price: c.itemId?.price || 0,
      date: c.timestamp,
    }));

    res.json(result);
  } catch (error) {
    console.error("Dashboard fetch error:", error.stack);
    res.status(500).json({ message: "Server error" });
  }
};
exports.deleteCartItem = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ message: "Unauthorized" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.id;
    const cartItem = await Cart.findById(req.params.id);

    if (!cartItem) return res.status(404).json({ message: "Item not found" });
    if (cartItem.userId.toString() !== userId)
      return res.status(403).json({ message: "Forbidden" });

    await Cart.findByIdAndDelete(req.params.id);
    res.json({ message: "Item deleted from cart" });
  } catch (err) {
    console.error("Delete error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
