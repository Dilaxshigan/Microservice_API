const express = require("express");
const axios = require("axios");
const Order = require("./models/Order");
const { productServiceUrl } = require("./config");
const { publishOrderCreated } = require("./rabbitmq");

const router = express.Router();

router.get("/", async (req, res) => {
  const userId = req.headers["x-user-id"];
  const filter = {};
  if (userId) {
    filter.userId = userId;
  }
  const orders = await Order.find(filter).sort({ createdAt: -1 }).lean();
  res.json(orders);
});

router.get("/:id", async (req, res) => {
  const order = await Order.findById(req.params.id).lean();
  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }
  res.json(order);
});

router.post("/", async (req, res) => {
  const userId = req.headers["x-user-id"];
  if (!userId) {
    return res.status(401).json({ message: "Unauthenticated" });
  }

  const { items, currency } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Items are required" });
  }

  const enrichedItems = [];
  let totalAmount = 0;

  for (const item of items) {
    const { productId, quantity } = item;
    if (!productId || !quantity || quantity <= 0) {
      return res
        .status(400)
        .json({ message: "productId and quantity > 0 are required" });
    }

    const reserveUrl = `${productServiceUrl}/products/${productId}/reserve`;
    const reserveResp = await axios.post(reserveUrl, { quantity });
    const product = reserveResp.data.product;

    const lineTotal = product.price * quantity;
    totalAmount += lineTotal;
    enrichedItems.push({
      productId,
      name: product.name,
      quantity,
      price: product.price
    });
  }

  const order = await Order.create({
    userId,
    status: "confirmed",
    items: enrichedItems,
    totalAmount,
    currency: currency || "USD"
  });

  await publishOrderCreated(order);

  res.status(201).json(order);
});

router.patch("/:id/status", async (req, res) => {
  const { status } = req.body;
  if (!status) {
    return res.status(400).json({ message: "Status is required" });
  }

  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true }
  ).lean();

  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  res.json(order);
});

module.exports = router;

