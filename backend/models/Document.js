const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    fileUrl: { type: String, required: true },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    version: { type: Number, default: 1 },
    status: {
      type: String,
      enum: ["draft", "review", "signed"],
      default: "draft",
    },
    signatures: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        signatureImage: String,
        signedAt: Date,
      },
    ],
  },
  { timestamps: true },
);

module.exports = mongoose.model("Document", documentSchema);
