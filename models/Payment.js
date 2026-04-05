const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema({
  campaignId: String,
  businessEmail: String,
  creatorEmail: String,
  amount: Number,
  commission: Number,
  creatorPayout: Number,
  status: {
    type: String,
    default: "pending" // pending, held, released
  },
  createdAt: { type: Date, default: Date.now },
  releasedAt: Date
});

module.exports = mongoose.model("Payment", paymentSchema);
