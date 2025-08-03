const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/intern-portal';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Intern Schema
const internSchema = new mongoose.Schema({
  name: String,
  email: String,
  referralCode: String,
  donationsRaised: Number,
  joinDate: { type: Date, default: Date.now },
  rewards: [{
    name: String,
    unlocked: Boolean,
    threshold: Number
  }]
});

const Intern = mongoose.model('Intern', internSchema);

// Routes
app.get('/api/intern/:id', async (req, res) => {
  try {
    let intern = await Intern.findById(req.params.id);
    
    // If intern doesn't exist, create dummy data
    if (!intern) {
      intern = new Intern({
        name: 'Alex Johnson',
        email: 'alex.johnson@company.com',
        referralCode: 'alex2025',
        donationsRaised: 2450,
        rewards: [
          { name: 'Welcome Badge', unlocked: true, threshold: 0 },
          { name: 'First $100', unlocked: true, threshold: 100 },
          { name: 'Rising Star', unlocked: true, threshold: 500 },
          { name: 'Top Performer', unlocked: true, threshold: 1000 },
          { name: 'Elite Fundraiser', unlocked: true, threshold: 2000 },
          { name: 'Legend Status', unlocked: false, threshold: 5000 }
        ]
      });
      await intern.save();
    }
    
    res.json(intern);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/leaderboard', async (req, res) => {
  try {
    const leaderboard = [
      { name: 'Sarah Chen', donationsRaised: 3200, referralCode: 'sarah2025' },
      { name: 'Alex Johnson', donationsRaised: 2450, referralCode: 'alex2025' },
      { name: 'Mike Rodriguez', donationsRaised: 1890, referralCode: 'mike2025' },
      { name: 'Emma Davis', donationsRaised: 1650, referralCode: 'emma2025' },
      { name: 'James Wilson', donationsRaised: 1420, referralCode: 'james2025' }
    ];
    
    res.json(leaderboard);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  
  // Dummy authentication - always successful
  const dummyInternId = '507f1f77bcf86cd799439011';
  
  res.json({ 
    success: true, 
    internId: dummyInternId,
    message: 'Login successful'
  });
});

app.post('/api/signup', async (req, res) => {
  const { name, email, password } = req.body;
  
  // Validate input
  if (!name || !email || !password) {
    return res.status(400).json({ 
      success: false, 
      error: 'All fields are required' 
    });
  }
  
  // Create new intern with initial values
  try {
    // Check if user already exists
    const existingIntern = await Intern.findOne({ email });
    if (existingIntern) {
      return res.status(400).json({ 
        success: false, 
        error: 'User with this email already exists' 
      });
    }
    
    const referralCode = name.toLowerCase().replace(/\s+/g, '') + '2025';
    
    const newIntern = new Intern({
      name,
      email,
      referralCode,
      donationsRaised: 0, // Start with 0 donations
      rewards: [
        { name: 'Welcome Badge', unlocked: true, threshold: 0 }, // Only welcome badge unlocked
        { name: 'First $100', unlocked: false, threshold: 100 }, // All others locked
        { name: 'Rising Star', unlocked: false, threshold: 500 },
        { name: 'Top Performer', unlocked: false, threshold: 1000 },
        { name: 'Elite Fundraiser', unlocked: false, threshold: 2000 },
        { name: 'Legend Status', unlocked: false, threshold: 5000 }
      ]
    });
    
    await newIntern.save();
    
    res.json({ 
      success: true, 
      internId: newIntern._id,
      message: 'Account created successfully! Welcome to the Intern Portal.'
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to create account. Please try again.' 
    });
  }
});

// Serve frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});