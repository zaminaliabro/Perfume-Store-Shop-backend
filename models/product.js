const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  name: String,
  price: Number,
  description: String,
  image: String,
  orders: {
    type: Number,
    default: 0,
  },
});

module.exports = mongoose.model("Product", productSchema);
