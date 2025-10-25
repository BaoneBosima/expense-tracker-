import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Toaster, toast } from 'react-hot-toast';
import { io } from 'socket.io-client';
import Dashboard from './components/Dashboard';
import TransactionForm from './components/TransactionForm';
import TransactionList from './components/TransactionList';
import Navigation from './components/Navigation';
import { BudgetManager, Analytics, ReceiptScanner, AuthForm, FinancialHealth } from './components/PlaceholderComponents';
import './App.css';

interface User {
  id: string;
  email: string;
  name: string;
}

interface Transaction {
  _id: string;
  amount: number;
  description: string;
  category: string;
  type: 'income' | 'expense';
  date: string;
  paymentMethod: string;
  tags: string[];
  aiConfidence?: number;
}

interface Budget {
  _id: string;
  category: string;
  limit: number;
  spent: number;
  period: string;
}

interface AppState {
  user: User | null;
  token: string | null;
  transactions: Transaction[];
  budgets: Budget[];
  loading: boolean;
  currentView: 'dashboard' | 'transactions' | 'budgets' | 'analytics' | 'scanner' | 'health';
  theme: 'light' | 'dark';
}

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    user: null,
    token: localStorage.getItem('token'),
    transactions: [],
    budgets: [],
    loading: false,
    currentView: 'dashboard',
    theme: 'light'
  });

  const [socket, setSocket] = useState<any>(null);

  // Initialize socket connection
  useEffect(() => {
    if (state.token && state.user) {
      const newSocket = io('http://localhost:5000');
      newSocket.emit('join-user-room', state.user.id);
      setSocket(newSocket);

      newSocket.on('transactionAdded', (transaction: Transaction) => {
        setState(prev => ({
          ...prev,
          transactions: [transaction, ...prev.transactions]
        }));
        toast.success('New transaction added!', {
          icon: '💰',
          duration: 3000,
        });
      });

      return () => {
        newSocket.close();
      };
    }
  }, [state.token, state.user]);

  // Load user data on app start
  useEffect(() => {
    if (state.token) {
      loadUserData();
    }
  }, [state.token]);

  const loadUserData = async () => {
    try {
      setState(prev => ({ ...prev, loading: true }));
      
      const [transactionsRes, budgetsRes] = await Promise.all([
        axios.get('/api/transactions', {
          headers: { Authorization: `Bearer ${state.token}` }
        }),
        axios.get('/api/budgets', {
          headers: { Authorization: `Bearer ${state.token}` }
        })
      ]);

      setState(prev => ({
        ...prev,
        transactions: transactionsRes.data.transactions,
        budgets: budgetsRes.data,
        loading: false
      }));
    } catch (error) {
      console.error('Failed to load user data:', error);
      setState(prev => ({ ...prev, loading: false }));
    }
  };

  const handleLogin = (token: string, user: User) => {
    setState(prev => ({
      ...prev,
      token,
      user
    }));
    localStorage.setItem('token', token);
    toast.success(`Welcome back, ${user.name}!`, {
      icon: '👋',
      duration: 3000,
    });
  };

  const handleLogout = () => {
    setState(prev => ({
      ...prev,
      user: null,
      token: null,
      transactions: [],
      budgets: [],
      currentView: 'dashboard'
    }));
    localStorage.removeItem('token');
    if (socket) {
      socket.close();
    }
    toast.success('Logged out successfully!', {
      icon: '👋',
      duration: 2000,
    });
  };

  const addTransaction = async (transactionData: Partial<Transaction>) => {
    try {
      const response = await axios.post('/api/transactions', transactionData, {
        headers: { Authorization: `Bearer ${state.token}` }
      });

      setState(prev => ({
        ...prev,
        transactions: [response.data, ...prev.transactions]
      }));

      toast.success('Transaction added successfully!', {
        icon: '✅',
        duration: 3000,
      });
    } catch (error) {
      console.error('Failed to add transaction:', error);
      toast.error('Failed to add transaction. Please try again.', {
        icon: '❌',
        duration: 4000,
      });
    }
  };

  const addBudget = async (budgetData: Partial<Budget>) => {
    try {
      const response = await axios.post('/api/budgets', budgetData, {
        headers: { Authorization: `Bearer ${state.token}` }
      });

      setState(prev => ({
        ...prev,
        budgets: [...prev.budgets, response.data]
      }));

      toast.success('Budget created successfully!', {
        icon: '📊',
        duration: 3000,
      });
    } catch (error) {
      console.error('Failed to add budget:', error);
      toast.error('Failed to create budget. Please try again.', {
        icon: '❌',
        duration: 4000,
      });
    }
  };

  const toggleTheme = () => {
    setState(prev => ({
      ...prev,
      theme: prev.theme === 'light' ? 'dark' : 'light'
    }));
  };

  const setCurrentView = (view: AppState['currentView']) => {
    setState(prev => ({ ...prev, currentView: view }));
  };

  if (!state.user || !state.token) {
    return (
      <div className={`app ${state.theme}`}>
        <Toaster 
          position="top-right"
          toastOptions={{
            style: {
              background: state.theme === 'dark' ? '#1a1a1a' : '#fff',
              color: state.theme === 'dark' ? '#fff' : '#000',
              border: `1px solid ${state.theme === 'dark' ? '#333' : '#e0e0e0'}`,
            },
          }}
        />
        <AuthForm onLogin={handleLogin} theme={state.theme} />
      </div>
    );
  }

  return (
    <div className={`app ${state.theme}`}>
      <Toaster 
        position="top-right"
        toastOptions={{
          style: {
            background: state.theme === 'dark' ? '#1a1a1a' : '#fff',
            color: state.theme === 'dark' ? '#fff' : '#000',
            border: `1px solid ${state.theme === 'dark' ? '#333' : '#e0e0e0'}`,
          },
        }}
      />

      <Navigation
        user={state.user}
        currentView={state.currentView}
        onViewChange={setCurrentView}
        onLogout={handleLogout}
        onThemeToggle={toggleTheme}
        theme={state.theme}
      />

      <main className="main-content">
        <AnimatePresence mode="wait">
          {state.loading ? (
            <motion.div 
              className="loading-container"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="loading-spinner">
                <div className="expense-icon">💰</div>
                <p>Loading your financial data...</p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={state.currentView}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {state.currentView === 'dashboard' && (
                <Dashboard
                  transactions={state.transactions}
                  budgets={state.budgets}
                  theme={state.theme}
                  onAddTransaction={addTransaction}
                />
              )}
              
              {state.currentView === 'transactions' && (
                <TransactionList
                  transactions={state.transactions}
                  theme={state.theme}
                />
              )}
              
              {state.currentView === 'budgets' && (
                <BudgetManager
                  budgets={state.budgets}
                  transactions={state.transactions}
                  theme={state.theme}
                  onAddBudget={addBudget}
                />
              )}
              
              {state.currentView === 'analytics' && (
                <Analytics
                  transactions={state.transactions}
                  budgets={state.budgets}
                  theme={state.theme}
                />
              )}
              
              {state.currentView === 'scanner' && (
                <ReceiptScanner
                  theme={state.theme}
                  onTransactionAdd={addTransaction}
                />
              )}
              
              {state.currentView === 'health' && (
                <FinancialHealth
                  transactions={state.transactions}
                  theme={state.theme}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Floating Action Button */}
      <motion.div
        className="fab-container"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.5 }}
      >
        <motion.button
          className="fab"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setCurrentView('transactions')}
          title="Add Transaction"
        >
          💰
        </motion.button>
      </motion.div>
    </div>
  );
};

export default App;
