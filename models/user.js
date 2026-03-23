const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: String, // optional but useful
  email: String,
  password: String,

  role: {
    type: String,
    enum: ["admin", "customer"],
    default: "customer",
  },

  otp: String,
  otpExpire: Date, // 🔴 ye add karna zaroori hai
});

module.exports = mongoose.model("User", userSchema);
