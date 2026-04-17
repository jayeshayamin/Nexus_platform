const express = require("express");
const User = require("../models/User");
const auth = require("../middleware/auth");

const router = express.Router();

// Get user profile
router.get("/profile", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update user profile
router.put("/profile", auth, async (req, res) => {
  const { bio, startupHistory, investmentHistory, preferences } = req.body;
  try {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { bio, startupHistory, investmentHistory, preferences },
      { new: true },
    ).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
