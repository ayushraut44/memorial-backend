const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema({
  campaignId: String,
  creatorEmail: String,
  creatorName: String,
  status: { type: String, default: "pending" },
  reelLink: { type: String, default: "" },
  storyScreenshot: { type: String, default: "" },
  workSubmitted: { type: Boolean, default: false },
  workApproved: { type: Boolean, default: false },
  submittedAt: Date,
  approvedAt: Date
});

module.exports = mongoose.model("Application", applicationSchema);
