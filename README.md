# 💰 Smart Expense Tracker

An AI-powered personal expense tracker with smart categorization, budget management, and financial insights.

## ✨ Features

### 🌟 Core Features
- **Smart Transaction Tracking** - Add income and expenses with AI categorization
- **Budget Management** - Set spending limits and track progress
- **Financial Analytics** - Detailed insights and spending patterns
- **Receipt Scanning** - OCR-powered receipt processing
- **Financial Health Score** - AI-powered financial wellness assessment
- **Real-time Updates** - Live transaction updates via WebSocket
- **Responsive Design** - Works perfectly on all devices
- **Dark/Light Theme** - Toggle between themes

### 🤖 AI Features
- **Smart Categorization** - AI automatically categorizes transactions
- **Receipt OCR** - Extract text from receipt images
- **Spending Insights** - AI-powered financial recommendations
- **Pattern Recognition** - Learn from spending habits
- **Financial Health Analysis** - Comprehensive wellness scoring

### 🎨 UI/UX Features
- **Smooth Animations** - Powered by Framer Motion
- **Interactive Dashboard** - Beautiful financial overview
- **Real-time Notifications** - Toast notifications for actions
- **Voice Commands** - Voice-powered transaction logging
- **Social Sharing** - Share financial insights
- **Mobile-First Design** - Optimized for mobile devices

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- Python (v3.8 or higher)
- MongoDB (local or cloud)

### Installation

1. **Clone and setup the project:**
```bash
cd expense-tracker
npm run install-all
```

2. **Configure environment variables:**
```bash
cp env.example .env
# Edit .env with your configuration
```

3. **Start the services:**
```bash
# Start all services
npm run dev

# Or start individually:
npm run server    # Backend server
npm run client    # React frontend
cd ai-service && python main.py  # AI service
```

4. **Open your browser:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - AI Service: http://localhost:8000

## 🏗️ Architecture

```
expense-tracker/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── App.tsx        # Main app component
│   │   └── App.css        # Styles
│   └── package.json
├── ai-service/            # Python AI service
│   ├── main.py           # FastAPI AI service
│   └── requirements.txt
├── server.js             # Node.js backend
├── package.json
└── README.md
```

## 🔧 Tech Stack

### Frontend
- **React 18** - Modern React with hooks
- **TypeScript** - Type-safe development
- **Framer Motion** - Smooth animations
- **Chart.js** - Data visualization
- **Lucide React** - Beautiful icons
- **React Hot Toast** - Notifications
- **React Dropzone** - File uploads

### Backend
- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **Socket.io** - Real-time communication
- **MongoDB** - Database
- **JWT** - Authentication
- **Multer** - File uploads
- **Tesseract.js** - OCR processing

### AI Service
- **FastAPI** - Modern Python web framework
- **Scikit-learn** - Machine learning
- **NumPy** - Numerical computing
- **Pandas** - Data manipulation
- **Tesseract** - OCR processing

## 🌐 API Endpoints

### Backend API (Port 5000)
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/transactions` - Add transaction
- `GET /api/transactions` - Get transactions
- `POST /api/transactions/receipt` - Upload receipt
- `POST /api/budgets` - Create budget
- `GET /api/budgets` - Get budgets
- `GET /api/analytics/summary` - Financial summary
- `GET /api/analytics/health-score` - Health score

### AI Service API (Port 8000)
- `POST /predict/category` - Categorize transaction
- `POST /process/receipt` - Process receipt OCR
- `GET /health` - Health check

## 🎯 Usage Examples

### Add Transaction
```typescript
const transaction = {
  amount: 25.50,
  description: "Coffee at Starbucks",
  category: "Food & Dining",
  type: "expense",
  paymentMethod: "card"
};

const response = await fetch('/api/transactions', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify(transaction)
});
```

### Upload Receipt
```typescript
const formData = new FormData();
formData.append('receipt', file);

const response = await fetch('/api/transactions/receipt', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`
  },
  body: formData
});

const { ocrText, suggestedCategory } = await response.json();
```

### Get Financial Summary
```typescript
const response = await fetch('/api/analytics/summary?period=month', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

const { income, expenses, savings, categoryBreakdown } = await response.json();
```

## 🚀 Deployment

### Frontend (Vercel)
```bash
cd client
npm run build
# Deploy to Vercel
```

### Backend (Render/Railway)
```bash
# Deploy server.js to your preferred platform
```

### AI Service (Docker)
```bash
cd ai-service
docker build -t expense-ai .
docker run -p 8000:8000 expense-ai
```

## 🔮 Future Enhancements

- [ ] **Bank Integration** - Connect bank accounts
- [ ] **Investment Tracking** - Portfolio management
- [ ] **Bill Reminders** - Automated bill tracking
- [ ] **Expense Sharing** - Family/household budgets
- [ ] **Tax Reporting** - Generate tax reports
- [ ] **Mobile App** - React Native version
- [ ] **Voice Commands** - Voice transaction logging
- [ ] **Machine Learning** - Advanced spending predictions

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Tesseract.js for OCR capabilities
- Framer Motion for animations
- Chart.js for visualizations
- FastAPI for AI service
- React community for amazing tools

---

**Made with ❤️ and AI** 💰


