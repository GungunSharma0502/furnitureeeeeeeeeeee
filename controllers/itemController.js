const Item = require("../models/ItemModel");

const seedItems = async (req, res) => {
  try {
    const items = req.body.items;
    if (!items || !Array.isArray(items)) {
      return res.status(400).json({ message: "Invalid item data" });
    }

    await Item.deleteMany(); // Optional
    const createdItems = await Item.insertMany(items);

    res.status(201).json({ message: "Items added successfully", items: createdItems });
  } catch (error) {
    console.error("Seeding error:", error.message);
    res.status(500).json({ message: "Failed to seed items" });
  }
};

const getItems = async (req, res) => {
  try {
    const items = await Item.find();
    res.json(items);
  } catch (error) {
    console.error("Item fetch error:", error.message);
    res.status(500).json({ message: "Failed to fetch items" });
  }
};

module.exports = { seedItems, getItems };
