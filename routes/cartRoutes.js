const express = require("express");
const router = express.Router();
const { addToCart, getCartDashboard, deleteCartItem } = require("../controllers/cartController");

router.post("/", addToCart);
router.get("/dashboard", getCartDashboard);
router.delete("/:id", deleteCartItem); // 👈 add this

module.exports = router;
