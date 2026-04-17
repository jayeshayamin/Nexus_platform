const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["investor", "entrepreneur"], required: true },
    bio: String,
    startupHistory: [String],
    investmentHistory: [String],
    preferences: Object,
    profilePicture: String,
    twoFactorEnabled: { type: Boolean, default: false },
    otp: String,
    otpExpires: Date,
  },
  { timestamps: true },
);

module.exports = mongoose.model("User", userSchema);
