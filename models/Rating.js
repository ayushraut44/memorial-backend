const mongoose = require("mongoose");

const ratingSchema = new mongoose.Schema({
  campaignId: String,
  creatorEmail: String,
  creatorName: String,
  businessEmail: String,
  businessName: String,
  rating: { type: Number, min: 1, max: 5 },
  review: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Rating", ratingSchema);
