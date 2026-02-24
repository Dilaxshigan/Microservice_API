const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true },
    name: { type: String },
    quantity: { type: Number, required: true },
    price: { type: Number, required: true }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    status: {
      type: String,
      enum: ["pending", "confirmed", "shipped", "cancelled"],
      default: "pending",
      index: true
    },
    items: { type: [orderItemSchema], required: true },
    totalAmount: { type: Number, required: true },
    currency: { type: String, default: "USD" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);

