const express = require("express");
const multer = require("multer");
const Document = require("../models/Document");
const auth = require("../middleware/auth");

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

// Upload document
router.post("/", auth, upload.single("file"), async (req, res) => {
  const { title } = req.body;
  try {
    const document = new Document({
      title,
      fileUrl: req.file.path,
      uploadedBy: req.user.id,
    });
    await document.save();
    res.status(201).json(document);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get documents
router.get("/", auth, async (req, res) => {
  try {
    const documents = await Document.find({ uploadedBy: req.user.id }).populate(
      "uploadedBy",
      "name",
    );
    res.json(documents);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add signature
router.post("/:id/sign", auth, async (req, res) => {
  const { signatureImage } = req.body;
  try {
    const document = await Document.findById(req.params.id);
    document.signatures.push({
      user: req.user.id,
      signatureImage,
      signedAt: new Date(),
    });
    await document.save();
    res.json(document);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
