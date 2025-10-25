// Import required dependencies for the expense tracker backend
const express = require('express');           // Web framework for Node.js
const cors = require('cors');                 // Cross-Origin Resource Sharing middleware
const mongoose = require('mongoose');         // MongoDB object modeling tool
const bcrypt = require('bcryptjs');           // Password hashing library
const jwt = require('jsonwebtoken');          // JSON Web Token for authentication
const multer = require('multer');             // Middleware for handling multipart/form-data (file uploads)
const sharp = require('sharp');               // High-performance image processing library
const Tesseract = require('tesseract.js');    // OCR (Optical Character Recognition) library
const cron = require('node-cron');            // Task scheduler for automated jobs
const { Server } = require('socket.io');      // Real-time bidirectional event-based communication
const http = require('http');                 // HTTP server module
const nodemailer = require('nodemailer');     // Email sending library
require('dotenv').config();                   // Load environment variables from .env file

// Initialize Express application and HTTP server
const app = express();
const server = http.createServer(app);

// Configure Socket.IO for real-time communication with CORS settings
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",  // Allow connections from React frontend
    methods: ["GET", "POST", "PUT", "DELETE"]  // Allowed HTTP methods
  }
});

// Configure middleware for the Express application
app.use(cors());                    // Enable CORS for all routes
app.use(express.json());           // Parse JSON request bodies
app.use(express.static('uploads')); // Serve static files from uploads directory

// Configure file upload middleware using Multer
const storage = multer.memoryStorage();  // Store files in memory for processing
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB file size limit
  fileFilter: (req, file, cb) => {
    // Only allow image files to be uploaded
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

// MongoDB Database Schemas - Define data structures for the application

// User schema: Stores user account information and preferences
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },  // User's email address (unique identifier)
  password: { type: String, required: true },             // Hashed password for authentication
  name: { type: String, required: true },                 // User's display name
  preferences: {                                           // User preferences and settings
    currency: { type: String, default: 'USD' },          // Preferred currency
    theme: { type: String, default: 'light' },            // UI theme preference
    notifications: { type: Boolean, default: true },      // Email notifications enabled
    budgetAlerts: { type: Boolean, default: true }        // Budget alert notifications
  },
  financialGoals: [{                                       // Array of financial goals
    name: String,                                          // Goal name/description
    targetAmount: Number,                                 // Target amount to save
    currentAmount: Number,                                 // Current progress
    deadline: Date,                                        // Goal deadline
    category: String                                       // Goal category
  }],
  createdAt: { type: Date, default: Date.now }           // Account creation timestamp
});

// Transaction schema: Stores individual financial transactions
const transactionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // Reference to user
  amount: { type: Number, required: true },                                      // Transaction amount
  description: { type: String, required: true },                                 // Transaction description
  category: { type: String, required: true },                                   // Expense/income category
  subcategory: String,                                                           // Optional subcategory
  date: { type: Date, default: Date.now },                                       // Transaction date
  type: { type: String, enum: ['income', 'expense'], required: true },           // Transaction type
  paymentMethod: { type: String, enum: ['cash', 'card', 'bank_transfer', 'digital_wallet'], default: 'card' },
  location: {                                                                    // Optional location data
    name: String,                                                                // Location name
    coordinates: { lat: Number, lng: Number }                                   // GPS coordinates
  },
  receipt: {                                                                     // Receipt information
    filename: String,                                                            // Stored filename
    originalName: String,                                                       // Original filename
    ocrText: String                                                              // OCR extracted text
  },
  tags: [String],                                                               // User-defined tags
  aiConfidence: Number,                                                         // AI categorization confidence score
  recurring: {                                                                  // Recurring transaction settings
    isRecurring: { type: Boolean, default: false },                            // Is this recurring?
    frequency: { type: String, enum: ['daily', 'weekly', 'monthly', 'yearly'] }, // Recurrence frequency
    nextDue: Date                                                               // Next due date
  },
  createdAt: { type: Date, default: Date.now }                                  // Creation timestamp
});

// Budget schema: Stores user budget limits and spending tracking
const budgetSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // Reference to user
  category: { type: String, required: true },                                   // Budget category
  limit: { type: Number, required: true },                                      // Budget limit amount
  spent: { type: Number, default: 0 },                                          // Amount spent in this category
  period: { type: String, enum: ['weekly', 'monthly', 'yearly'], default: 'monthly' }, // Budget period
  startDate: { type: Date, default: Date.now },                                 // Budget start date
  endDate: Date,                                                                // Budget end date
  alerts: {                                                                     // Alert configuration
    enabled: { type: Boolean, default: true },                                 // Are alerts enabled?
    threshold: { type: Number, default: 80 }                                    // Alert when 80% of budget is spent
  }
});

// Create Mongoose models from schemas for database operations
const User = mongoose.model('User', userSchema);
const Transaction = mongoose.model('Transaction', transactionSchema);
const Budget = mongoose.model('Budget', budgetSchema);

// Connect to MongoDB database
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/expense-tracker');

// JWT Secret for token signing and verification
const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_here';

// Email configuration for sending notifications
const transporter = nodemailer.createTransporter({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,  // Gmail username from environment variables
    pass: process.env.EMAIL_PASS  // Gmail app password from environment variables
  }
});

// Authentication middleware: Verifies JWT tokens for protected routes
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];  // Get Authorization header
  const token = authHeader && authHeader.split(' ')[1];  // Extract token from "Bearer TOKEN"

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  // Verify the JWT token
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user;  // Attach user info to request object
    next();          // Continue to the next middleware/route handler
  });
};

// AI-powered transaction categorization function
// Uses rule-based categorization to automatically assign categories to transactions
async function categorizeTransaction(description, amount) {
  // This would integrate with the AI service in a production environment
  // For now, using simple rule-based categorization with keyword matching
  
  const description_lower = description.toLowerCase();
  
  // Define category keywords for intelligent categorization
  const categories = {
    'food': ['restaurant', 'cafe', 'food', 'dining', 'grocery', 'supermarket', 'coffee', 'lunch', 'dinner'],
    'transport': ['uber', 'taxi', 'gas', 'fuel', 'parking', 'metro', 'bus', 'train', 'flight'],
    'entertainment': ['movie', 'cinema', 'netflix', 'spotify', 'game', 'concert', 'theater'],
    'shopping': ['amazon', 'store', 'shop', 'mall', 'clothing', 'electronics', 'book'],
    'health': ['pharmacy', 'doctor', 'hospital', 'medicine', 'medical', 'gym', 'fitness'],
    'utilities': ['electric', 'water', 'internet', 'phone', 'rent', 'mortgage', 'insurance'],
    'education': ['school', 'university', 'course', 'book', 'tuition', 'education'],
    'travel': ['hotel', 'vacation', 'travel', 'booking', 'airbnb', 'trip']
  };

  // Check if description contains any category keywords
  for (const [category, keywords] of Object.entries(categories)) {
    if (keywords.some(keyword => description_lower.includes(keyword))) {
      return { category, confidence: 0.85 };  // High confidence for keyword matches
    }
  }

  // Fallback categorization based on transaction amount
  if (amount < 10) return { category: 'miscellaneous', confidence: 0.6 };
  if (amount < 50) return { category: 'food', confidence: 0.7 };
  if (amount < 200) return { category: 'shopping', confidence: 0.7 };
  return { category: 'utilities', confidence: 0.6 };
}

// OCR processing function for receipt image analysis
// Uses Tesseract.js to extract text from receipt images
async function processReceipt(imageBuffer) {
  try {
    // Process image with Tesseract OCR engine
    const { data: { text } } = await Tesseract.recognize(imageBuffer, 'eng', {
      logger: m => console.log(m)  // Log OCR processing progress
    });
    return text;  // Return extracted text
  } catch (error) {
    console.error('OCR processing failed:', error);
    return null;  // Return null if OCR fails
  }
}

// ============================================================================
// API ROUTES - Define all HTTP endpoints for the application
// ============================================================================

// Authentication Routes
// POST /api/auth/register - User registration endpoint
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;  // Extract user data from request
    
    // Check if user already exists in database
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password using bcrypt for security
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user document
    const user = new User({
      email,
      password: hashedPassword,
      name
    });

    await user.save();  // Save user to database

    // Generate JWT token for authentication
    const token = jwt.sign({ userId: user._id }, JWT_SECRET);

    // Return success response with token and user info
    res.status(201).json({
      message: 'User created successfully',
      token,
      user: { id: user._id, email: user.email, name: user.name }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/auth/login - User login endpoint
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;  // Extract login credentials

    // Find user by email address
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Verify password using bcrypt
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate JWT token for authenticated session
    const token = jwt.sign({ userId: user._id }, JWT_SECRET);

    // Return success response with token and user info
    res.json({
      message: 'Login successful',
      token,
      user: { id: user._id, email: user.email, name: user.name }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Transaction routes
app.post('/api/transactions', authenticateToken, async (req, res) => {
  try {
    const { amount, description, category, type, paymentMethod, location, tags } = req.body;
    
    // AI categorization if category not provided
    let finalCategory = category;
    let aiConfidence = 0;
    
    if (!category) {
      const aiResult = await categorizeTransaction(description, amount);
      finalCategory = aiResult.category;
      aiConfidence = aiResult.confidence;
    }

    const transaction = new Transaction({
      userId: req.user.userId,
      amount,
      description,
      category: finalCategory,
      type,
      paymentMethod,
      location,
      tags,
      aiConfidence
    });

    await transaction.save();

    // Update budget if it's an expense
    if (type === 'expense') {
      await Budget.findOneAndUpdate(
        { userId: req.user.userId, category: finalCategory },
        { $inc: { spent: amount } },
        { upsert: true }
      );
    }

    // Emit real-time update
    io.to(req.user.userId.toString()).emit('transactionAdded', transaction);

    res.status(201).json(transaction);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/transactions', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 20, category, type, startDate, endDate } = req.query;
    
    const query = { userId: req.user.userId };
    
    if (category) query.category = category;
    if (type) query.type = type;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const transactions = await Transaction.find(query)
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Transaction.countDocuments(query);

    res.json({
      transactions,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Receipt upload and OCR
app.post('/api/transactions/receipt', authenticateToken, upload.single('receipt'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Process image with Sharp
    const processedImage = await sharp(req.file.buffer)
      .resize(800, 600, { fit: 'inside' })
      .jpeg({ quality: 80 })
      .toBuffer();

    // Extract text using OCR
    const ocrText = await processReceipt(processedImage);
    
    // AI categorization based on OCR text
    const aiResult = await categorizeTransaction(ocrText, 0);

    res.json({
      ocrText,
      suggestedCategory: aiResult.category,
      confidence: aiResult.confidence,
      filename: req.file.originalname
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Budget routes
app.post('/api/budgets', authenticateToken, async (req, res) => {
  try {
    const budget = new Budget({
      ...req.body,
      userId: req.user.userId
    });

    await budget.save();
    res.status(201).json(budget);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/budgets', authenticateToken, async (req, res) => {
  try {
    const budgets = await Budget.find({ userId: req.user.userId });
    res.json(budgets);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Analytics routes
app.get('/api/analytics/summary', authenticateToken, async (req, res) => {
  try {
    const { period = 'month' } = req.query;
    
    const startDate = new Date();
    if (period === 'week') {
      startDate.setDate(startDate.getDate() - 7);
    } else if (period === 'month') {
      startDate.setMonth(startDate.getMonth() - 1);
    } else if (period === 'year') {
      startDate.setFullYear(startDate.getFullYear() - 1);
    }

    const transactions = await Transaction.find({
      userId: req.user.userId,
      date: { $gte: startDate }
    });

    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const expenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const categoryBreakdown = transactions
      .filter(t => t.type === 'expense')
      .reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
      }, {});

    res.json({
      income,
      expenses,
      savings: income - expenses,
      categoryBreakdown,
      transactionCount: transactions.length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Financial health score
app.get('/api/analytics/health-score', authenticateToken, async (req, res) => {
  try {
    const transactions = await Transaction.find({
      userId: req.user.userId,
      date: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } // Last 30 days
    });

    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const expenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const savingsRate = income > 0 ? (income - expenses) / income : 0;
    
    // Calculate health score (0-100)
    let healthScore = 50; // Base score
    
    // Savings rate factor
    if (savingsRate > 0.2) healthScore += 20;
    else if (savingsRate > 0.1) healthScore += 10;
    else if (savingsRate < 0) healthScore -= 20;

    // Expense consistency factor
    const expenseVariance = calculateVariance(transactions.filter(t => t.type === 'expense').map(t => t.amount));
    if (expenseVariance < 1000) healthScore += 10; // Low variance is good

    // Category diversity factor
    const categories = new Set(transactions.filter(t => t.type === 'expense').map(t => t.category));
    if (categories.size > 5) healthScore += 10; // Good diversification

    healthScore = Math.max(0, Math.min(100, healthScore));

    res.json({
      score: Math.round(healthScore),
      savingsRate: Math.round(savingsRate * 100),
      recommendations: generateRecommendations(healthScore, savingsRate)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

function calculateVariance(numbers) {
  if (numbers.length === 0) return 0;
  const mean = numbers.reduce((sum, num) => sum + num, 0) / numbers.length;
  const variance = numbers.reduce((sum, num) => sum + Math.pow(num - mean, 2), 0) / numbers.length;
  return variance;
}

function generateRecommendations(score, savingsRate) {
  const recommendations = [];
  
  if (score < 40) {
    recommendations.push("Consider creating a budget to track your expenses better");
    recommendations.push("Try to reduce unnecessary spending");
  }
  
  if (savingsRate < 0.1) {
    recommendations.push("Aim to save at least 10% of your income");
  }
  
  if (score > 80) {
    recommendations.push("Great job! Consider investing your savings");
  }
  
  return recommendations;
}

// Socket.IO for real-time updates
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  socket.on('join-user-room', (userId) => {
    socket.join(userId);
    console.log(`User ${socket.id} joined room ${userId}`);
  });
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Scheduled tasks
cron.schedule('0 9 * * *', async () => {
  // Daily budget alerts
  console.log('Running daily budget alerts...');
  // Implementation for budget alerts
});

cron.schedule('0 0 1 * *', async () => {
  // Monthly financial reports
  console.log('Generating monthly financial reports...');
  // Implementation for monthly reports
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`💰 Expense Tracker Server running on port ${PORT}`);
  console.log(`🤖 AI Categorization Engine: ACTIVE`);
  console.log(`📊 Analytics Dashboard: ENABLED`);
  console.log(`📱 Real-time Updates: ACTIVE`);
});


