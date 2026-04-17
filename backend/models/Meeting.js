const mongoose = require("mongoose");

const meetingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "completed"],
      default: "pending",
    },
    roomId: String,
  },
  { timestamps: true },
);

module.exports = mongoose.model("Meeting", meetingSchema);
