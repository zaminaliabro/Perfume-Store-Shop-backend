const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const nodemailer = require("nodemailer");

const Order = require("../models/order");
const User = require("../models/user");
const Product = require("../models/product");

const {
  createProduct,
  getProducts,
  deleteProduct,
  updateProduct,
} = require("../controllers/product");

/* ===================== PRODUCT ROUTES ===================== */

router.post("/product", createProduct);
router.get("/products", getProducts);
router.delete("/product/:id", deleteProduct);
router.put("/product/:id", updateProduct);

/* ===================== SIGNUP ===================== */

router.post("/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email,
      password: hashedPassword,
      role: "customer",
    });

    await user.save();

    res.json({
      message: "Signup success",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Signup error",
    });
  }
});

/* ===================== LOGIN WITH OTP ===================== */

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password required",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "Invalid email" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }

    // ✅ Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    user.otp = otp;
    user.otpExpiry = Date.now() + 5 * 60 * 1000;
    await user.save();

    console.log("OTP:", otp); // 👈 debug

    // ✅ Email config (FIXED)
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 587,
      secure: false,
      auth: {
        user: "zaminaliabro476@gmail.com",
        pass: "toch qgkj azti gtyo", // ⚠️ yahan naya app password lagao
      },
    });

    console.log("Sending mail...");

    await transporter.sendMail({
      from: "zaminaliabro476@gmail.com",
      to: user.email,
      subject: "Your OTP Code",
      text: `Your OTP is ${otp}`, // ✅ fixed
    });

    res.json({
      message: "OTP sent to email",
      userId: user._id,
    });
  } catch (err) {
    console.error("EMAIL ERROR:", err); // 👈 full debug
    res.status(500).json({ message: "Error sending OTP" });
  }
});

/* ===================== VERIFY OTP ===================== */

router.post("/verify-otp", async (req, res) => {
  try {
    const { userId, otp } = req.body;

    const user = await User.findById(userId);

    if (!user || user.otp !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    if (user.otpExpiry < Date.now()) {
      return res.status(400).json({ message: "OTP expired" });
    }

    res.json({
      message: "Login successful",
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "OTP verification error" });
  }
});

/* ===================== ORDER CREATE ===================== */

router.post("/order/:id", async (req, res) => {
  try {
    const { userId, customer } = req.body;

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    const order = new Order({
      userId,
      productId: product._id,
      customer,
    });

    await order.save();

    res.json({
      message: "Order placed",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Server error",
    });
  }
});

/* ===================== GET USER ORDERS ===================== */

router.get("/my-orders/:userId", async (req, res) => {
  try {
    const orders = await Order.find({
      userId: req.params.userId,
    }).populate("productId");

    res.json(orders);
  } catch (err) {
    res.status(500).json({
      message: "Error fetching orders",
    });
  }
});

module.exports = router;
