// Placeholder components for remaining features
import React from 'react';
import { motion } from 'framer-motion';

export const BudgetManager: React.FC<any> = ({ budgets, theme }) => (
  <motion.div className="budget-grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
    <div className="budget-card">
      <h3>Budget Manager</h3>
      <p>Coming soon! Manage your budgets and track spending limits.</p>
    </div>
  </motion.div>
);

export const Analytics: React.FC<any> = ({ transactions, theme }) => (
  <motion.div className="analytics-container" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
    <div className="chart-card">
      <h3>Analytics Dashboard</h3>
      <p>Coming soon! Detailed financial analytics and insights.</p>
    </div>
  </motion.div>
);

export const ReceiptScanner: React.FC<any> = ({ theme, onTransactionAdd }) => (
  <motion.div className="scanner-container" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
    <h3>Receipt Scanner</h3>
    <p>Coming soon! Scan receipts with OCR and AI categorization.</p>
  </motion.div>
);

export const FinancialHealth: React.FC<any> = ({ transactions, theme }) => (
  <motion.div className="health-container" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
    <h3>Financial Health Score</h3>
    <p>Coming soon! Get your financial health score and recommendations.</p>
  </motion.div>
);

export const AuthForm: React.FC<any> = ({ onLogin, theme }) => (
  <div className="auth-container">
    <div className="auth-form">
      <h2 className="auth-title">💰 Smart Expense Tracker</h2>
      <p className="auth-subtitle">AI-powered personal finance management</p>
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <p>Authentication system coming soon!</p>
        <p>For now, you can explore the demo features.</p>
      </div>
    </div>
  </div>
);


