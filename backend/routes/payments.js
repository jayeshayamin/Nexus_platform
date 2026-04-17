const express = require("express");
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const Payment = require("../models/Payment");
const auth = require("../middleware/auth");

const router = express.Router();

// Create payment intent
router.post("/create-intent", auth, async (req, res) => {
  const { amount, type, description } = req.body;
  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount * 100, // in cents
      currency: "usd",
      metadata: { type, description },
    });

    const payment = new Payment({
      user: req.user.id,
      type,
      amount,
      stripePaymentIntentId: paymentIntent.id,
      description,
    });
    await payment.save();

    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get payment history
router.get("/history", auth, async (req, res) => {
  try {
    const payments = await Payment.find({ user: req.user.id });
    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
