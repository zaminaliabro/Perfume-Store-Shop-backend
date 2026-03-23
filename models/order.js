const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  userId: String,
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
  },
  customer: {
    name: String,
    address: String,
    phone: String,
  },
});

module.exports = mongoose.model("Order", orderSchema);
