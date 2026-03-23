const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const productRoutes = require("./router/auth");

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect("mongodb://127.0.0.1:27017/products");

mongoose.connection.once("open", () => {
  console.log("MongoDB Connected");
});

app.use("/api", productRoutes);

app.listen(2000, () => {
  console.log("Server running on port 2000");
});
