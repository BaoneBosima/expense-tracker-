import React from 'react';
import { motion } from 'framer-motion';
import { DollarSign, TrendingUp, TrendingDown, Target } from 'lucide-react';

interface Transaction {
  _id: string;
  amount: number;
  description: string;
  category: string;
  type: 'income' | 'expense';
  date: string;
  paymentMethod: string;
  tags: string[];
}

interface Budget {
  _id: string;
  category: string;
  limit: number;
  spent: number;
  period: string;
}

interface DashboardProps {
  transactions: Transaction[];
  budgets: Budget[];
  theme: 'light' | 'dark';
  onAddTransaction: (transaction: Partial<Transaction>) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ transactions, budgets, theme, onAddTransaction }) => {
  // Calculate summary statistics
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const savings = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? (savings / totalIncome) * 100 : 0;

  // Calculate monthly spending by category
  const monthlyExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

  // Get top spending categories
  const topCategories = Object.entries(monthlyExpenses)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 3);

  return (
    <div className="dashboard">
      <motion.div
        className="dashboard-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="card-header">
          <div>
            <h3 className="card-title">Total Income</h3>
            <p className="card-subtitle">This month</p>
          </div>
          <div className="card-icon">💰</div>
        </div>
        <div className="card-content">
          <div className="card-value income">${totalIncome.toFixed(2)}</div>
          <div className="card-description">
            <TrendingUp size={16} />
            {transactions.filter(t => t.type === 'income').length} transactions
          </div>
        </div>
      </motion.div>

      <motion.div
        className="dashboard-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <div className="card-header">
          <div>
            <h3 className="card-title">Total Expenses</h3>
            <p className="card-subtitle">This month</p>
          </div>
          <div className="card-icon">💸</div>
        </div>
        <div className="card-content">
          <div className="card-value expense">${totalExpenses.toFixed(2)}</div>
          <div className="card-description">
            <TrendingDown size={16} />
            {transactions.filter(t => t.type === 'expense').length} transactions
          </div>
        </div>
      </motion.div>

      <motion.div
        className="dashboard-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <div className="card-header">
          <div>
            <h3 className="card-title">Savings</h3>
            <p className="card-subtitle">{savingsRate.toFixed(1)}% rate</p>
          </div>
          <div className="card-icon">🎯</div>
        </div>
        <div className="card-content">
          <div className={`card-value ${savings >= 0 ? 'income' : 'expense'}`}>
            ${savings.toFixed(2)}
          </div>
          <div className="card-description">
            <Target size={16} />
            {savings >= 0 ? 'Great job!' : 'Over budget'}
          </div>
        </div>
      </motion.div>

      <motion.div
        className="dashboard-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <div className="card-header">
          <div>
            <h3 className="card-title">Top Categories</h3>
            <p className="card-subtitle">Highest spending</p>
          </div>
          <div className="card-icon">📊</div>
        </div>
        <div className="card-content">
          {topCategories.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {topCategories.map(([category, amount], index) => (
                <div key={category} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.9rem', opacity: 0.8 }}>{category}</span>
                  <span style={{ fontWeight: '600', color: '#ef4444' }}>${amount.toFixed(2)}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="card-description">No expenses yet</div>
          )}
        </div>
      </motion.div>

      <motion.div
        className="dashboard-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        <div className="card-header">
          <div>
            <h3 className="card-title">Budget Status</h3>
            <p className="card-subtitle">Active budgets</p>
          </div>
          <div className="card-icon">📋</div>
        </div>
        <div className="card-content">
          {budgets.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {budgets.slice(0, 3).map((budget) => {
                const percentage = (budget.spent / budget.limit) * 100;
                return (
                  <div key={budget._id} style={{ marginBottom: '0.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                      <span style={{ fontSize: '0.9rem', opacity: 0.8 }}>{budget.category}</span>
                      <span style={{ fontSize: '0.9rem', fontWeight: '600' }}>
                        ${budget.spent.toFixed(2)} / ${budget.limit.toFixed(2)}
                      </span>
                    </div>
                    <div className="progress-bar">
                      <div 
                        className={`progress-fill ${percentage > 80 ? 'danger' : percentage > 60 ? 'warning' : ''}`}
                        style={{ width: `${Math.min(percentage, 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="card-description">No budgets set</div>
          )}
        </div>
      </motion.div>

      <motion.div
        className="dashboard-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
      >
        <div className="card-header">
          <div>
            <h3 className="card-title">Quick Add</h3>
            <p className="card-subtitle">Add transaction</p>
          </div>
          <div className="card-icon">⚡</div>
        </div>
        <div className="card-content">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <motion.button
              className="form-button"
              style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}
              onClick={() => onAddTransaction({ type: 'expense', amount: 0, description: '', category: '' })}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              💸 Add Expense
            </motion.button>
            <motion.button
              className="form-button"
              style={{ fontSize: '0.9rem', padding: '0.5rem 1rem', background: 'linear-gradient(45deg, #4ade80, #22c55e)' }}
              onClick={() => onAddTransaction({ type: 'income', amount: 0, description: '', category: '' })}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              💰 Add Income
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Dashboard;


