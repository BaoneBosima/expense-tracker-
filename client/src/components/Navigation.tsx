import React from 'react';
import { motion } from 'framer-motion';
import { Home, CreditCard, BarChart3, Camera, Heart, LogOut, Sun, Moon } from 'lucide-react';

interface User {
  id: string;
  email: string;
  name: string;
}

interface NavigationProps {
  user: User;
  currentView: string;
  onViewChange: (view: string) => void;
  onLogout: () => void;
  onThemeToggle: () => void;
  theme: 'light' | 'dark';
}

const Navigation: React.FC<NavigationProps> = ({
  user,
  currentView,
  onViewChange,
  onLogout,
  onThemeToggle,
  theme
}) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'transactions', label: 'Transactions', icon: CreditCard },
    { id: 'budgets', label: 'Budgets', icon: BarChart3 },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'scanner', label: 'Scanner', icon: Camera },
    { id: 'health', label: 'Health', icon: Heart }
  ];

  return (
    <motion.nav
      className="navigation"
      initial={{ opacity: 0, y: -50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
    >
      <div className="nav-brand">
        <h1>💰 Smart Expense Tracker</h1>
      </div>

      <div className="nav-menu">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <motion.button
              key={item.id}
              className={`nav-item ${currentView === item.id ? 'active' : ''}`}
              onClick={() => onViewChange(item.id)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Icon size={18} />
              {item.label}
            </motion.button>
          );
        })}
      </div>

      <div className="nav-controls">
        <button
          className="logout-button"
          onClick={onThemeToggle}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
        >
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>

        <div className="user-info">
          <div className="user-avatar">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <span>{user.name}</span>
        </div>

        <button
          className="logout-button"
          onClick={onLogout}
          title="Logout"
        >
          <LogOut size={20} />
        </button>
      </div>
    </motion.nav>
  );
};

export default Navigation;


