import React from 'react';
import { motion } from 'framer-motion';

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

interface TransactionListProps {
  transactions: Transaction[];
  theme: 'light' | 'dark';
}

const TransactionList: React.FC<TransactionListProps> = ({ transactions, theme }) => {
  return (
    <motion.div
      className="transaction-list"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="card-header">
        <h2 className="card-title">Transaction History</h2>
        <p className="card-subtitle">All your financial transactions</p>
      </div>
      
      {transactions.length > 0 ? (
        <div>
          {transactions.map((transaction) => (
            <motion.div
              key={transaction._id}
              className="transaction-item"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="transaction-info">
                <div className="transaction-description">{transaction.description}</div>
                <div className="transaction-meta">
                  <span>{transaction.category}</span>
                  <span>{new Date(transaction.date).toLocaleDateString()}</span>
                  <span>{transaction.paymentMethod}</span>
                </div>
              </div>
              <div className={`transaction-amount ${transaction.type}`}>
                {transaction.type === 'expense' ? '-' : '+'}${transaction.amount.toFixed(2)}
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '2rem', opacity: 0.8 }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📝</div>
          <p>No transactions yet. Add your first transaction to get started!</p>
        </div>
      )}
    </motion.div>
  );
};

export default TransactionList;


