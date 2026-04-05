const mongoose = require("mongoose");

const campaignSchema = new mongoose.Schema({
  title: String,
  budget: Number,
  location: String,
  createdBy: String
});

module.exports = mongoose.model("Campaign", campaignSchema);