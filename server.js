const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(express.json());
app.use(cors());

mongoose.connect("mongodb://127.0.0.1:27017/memorial");

const User = require("./models/User");
const Campaign = require("./models/Campaign");
const Application = require("./models/Application");
const Rating = require("./models/Rating");
const Payment = require("./models/Payment");

app.get("/", (req, res) => {
  res.send("MEMORIAL is running");
});

// SIGNUP
app.post("/signup", async (req, res) => {
  try {
    const user = new User(req.body);
    await user.save();
    res.json({ message: "User created", user });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// LOGIN
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email, password });
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }
    res.json({ message: "Login successful", user });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// CAMPAIGN
app.post("/campaign", async (req, res) => {
  try {
    const campaign = new Campaign(req.body);
    await campaign.save();
    res.json({ message: "Campaign created", campaign });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get("/campaigns", async (req, res) => {
  const campaigns = await Campaign.find();
  res.json(campaigns);
});

// APPLICATION
app.post("/apply", async (req, res) => {
  try {
    const { campaignId, creatorEmail, creatorName } = req.body;
    const application = new Application({
      campaignId,
      creatorEmail,
      creatorName,
      status: "pending"
    });
    await application.save();
    res.json({ message: "Applied successfully!", application });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get("/applications/:campaignId", async (req, res) => {
  const applications = await Application.find({ 
    campaignId: req.params.campaignId 
  });
  res.json(applications);
});

app.put("/application/:applicationId", async (req, res) => {
  try {
    const { status } = req.body;
    const application = await Application.findByIdAndUpdate(
      req.params.applicationId,
      { status: status },
      { new: true }
    );
    res.json({ message: `Application ${status}`, application });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// SUBMIT WORK
app.post("/submit-work", async (req, res) => {
  try {
    const { applicationId, reelLink, storyScreenshot } = req.body;
    const application = await Application.findByIdAndUpdate(
      applicationId,
      { 
        reelLink: reelLink,
        storyScreenshot: storyScreenshot,
        workSubmitted: true,
        submittedAt: new Date()
      },
      { new: true }
    );
    res.json({ message: "Work submitted successfully!", application });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// APPROVE WORK
app.put("/approve-work/:applicationId", async (req, res) => {
  try {
    const application = await Application.findByIdAndUpdate(
      req.params.applicationId,
      { 
        workApproved: true,
        approvedAt: new Date(),
        status: "completed"
      },
      { new: true }
    );
    res.json({ message: "Work approved! Payment will be released.", application });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// RATINGS
app.post("/rate-creator", async (req, res) => {
  try {
    const { campaignId, creatorEmail, creatorName, businessEmail, businessName, rating, review } = req.body;
    const newRating = new Rating({
      campaignId,
      creatorEmail,
      creatorName,
      businessEmail,
      businessName,
      rating,
      review
    });
    await newRating.save();
    res.json({ message: "Rating submitted!", rating: newRating });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get("/ratings/:creatorEmail", async (req, res) => {
  try {
    const ratings = await Rating.find({ creatorEmail: req.params.creatorEmail });
    const averageRating = ratings.length > 0 
      ? (ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length).toFixed(1)
      : 0;
    res.json({ ratings, averageRating, totalReviews: ratings.length });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PAYMENT - Add Funds
app.post("/add-funds", async (req, res) => {
  try {
    const { businessEmail, amount, campaignId, creatorEmail } = req.body;
    const commission = amount * 0.2;
    const creatorPayout = amount - commission;
    
    const payment = new Payment({
      campaignId,
      businessEmail,
      creatorEmail,
      amount,
      commission,
      creatorPayout,
      status: "held"
    });
    await payment.save();
    
    res.json({ 
      message: `₹${amount} added to escrow! Commission: ₹${commission}`, 
      payment 
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PAYMENT - Release Payment (ONLY ONE VERSION)
app.post("/release-payment/:applicationId", async (req, res) => {
  try {
    const { applicationId } = req.params;
    const application = await Application.findById(applicationId);
    
    if (!application) {
      return res.status(404).json({ error: "Application not found" });
    }
    
    const payment = await Payment.findOne({ 
      campaignId: application.campaignId,
      creatorEmail: application.creatorEmail 
    });
    
    if (!payment) {
      return res.status(404).json({ error: "Payment not found. Please add funds first." });
    }
    
    payment.status = "released";
    payment.releasedAt = new Date();
    await payment.save();
    
    res.json({ 
      message: `₹${payment.creatorPayout} released to creator! You earned ₹${payment.commission} commission.`,
      payment 
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET PAYMENT STATUS
app.get("/payment/:campaignId/:creatorEmail", async (req, res) => {
  try {
    const payment = await Payment.findOne({ 
      campaignId: req.params.campaignId,
      creatorEmail: req.params.creatorEmail 
    });
    res.json(payment || { status: "not_found" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});