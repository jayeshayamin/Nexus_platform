const express = require("express");
const Meeting = require("../models/Meeting");
const User = require("../models/User");
const auth = require("../middleware/auth");

const router = express.Router();

// Create meeting
router.post("/", auth, async (req, res) => {
  const { title, description, participants, startTime, endTime } = req.body;

  if (!title || !participants?.length || !startTime || !endTime) {
    return res.status(400).json({
      message: "Title, participants, startTime and endTime are required",
    });
  }

  try {
    // Find participant user IDs by email
    const participantUsers = await User.find({
      email: { $in: participants },
    }).select("_id");
    const participantIds = participantUsers.map((user) => user._id);

    if (participantIds.length !== participants.length) {
      return res.status(400).json({
        message: "Some participants not found. Please check emails.",
      });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    const conflict = await Meeting.findOne({
      $or: [
        { organizer: req.user.id },
        { participants: req.user.id },
        { participants: { $in: participantIds } },
      ],
      status: { $in: ["pending", "accepted"] },
      $or: [
        { startTime: { $lt: end }, endTime: { $gt: start } },
        { startTime: { $gte: start, $lt: end } },
        { endTime: { $gt: start, $lte: end } },
      ],
    });

    if (conflict) {
      return res.status(409).json({
        message:
          "Meeting conflict detected for one of the selected participants",
      });
    }

    const meeting = new Meeting({
      title,
      description,
      participants: participantIds,
      organizer: req.user.id,
      startTime: start,
      endTime: end,
      roomId: Math.random().toString(36).substring(7),
    });
    await meeting.save();
    res.status(201).json(meeting);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get meetings for user
router.get("/", auth, async (req, res) => {
  try {
    const meetings = await Meeting.find({
      $or: [{ organizer: req.user.id }, { participants: req.user.id }],
    }).populate("organizer participants", "name email");
    res.json(meetings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update meeting status
router.put("/:id", auth, async (req, res) => {
  const { status } = req.body;
  try {
    const meeting = await Meeting.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true },
    );
    res.json(meeting);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
