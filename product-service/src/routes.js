const express = require("express");
const Product = require("./models/Product");

const router = express.Router();

router.get("/", async (req, res) => {
  const { q, category, minPrice, maxPrice } = req.query;
  const filter = {};

  if (q) {
    filter.name = { $regex: q, $options: "i" };
  }
  if (category) {
    filter.category = category;
  }
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  const products = await Product.find(filter).lean();
  res.json(products);
});

router.get("/:id", async (req, res) => {
  const product = await Product.findById(req.params.id).lean();
  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }
  res.json(product);
});

router.post("/", async (req, res) => {
  const { name, price, sku, quantity } = req.body;
  if (!name || price == null) {
    return res.status(400).json({ message: "Name and price are required" });
  }

  const product = await Product.create({
    ...req.body,
    quantity: quantity ?? 0
  });
  res.status(201).json(product);
});

router.put("/:id", async (req, res) => {
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  ).lean();

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }
  res.json(product);
});

router.delete("/:id", async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id).lean();
  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }
  res.status(204).send();
});

// Simple inventory decrement endpoint for order service (non-idempotent)
router.post("/:id/reserve", async (req, res) => {
  const { quantity } = req.body;
  const qty = Number(quantity) || 0;
  if (!qty || qty <= 0) {
    return res.status(400).json({ message: "Quantity must be > 0" });
  }

  const product = await Product.findOneAndUpdate(
    { _id: req.params.id, quantity: { $gte: qty } },
    { $inc: { quantity: -qty } },
    { new: true }
  ).lean();

  if (!product) {
    return res.status(409).json({ message: "Insufficient inventory" });
  }

  res.json({ success: true, product });
});

module.exports = router;

