import React, { useState } from 'react';
import './FloatingActionButton.css';

const FloatingActionButton = () => {
  const [isOpen, setIsOpen] = useState(false);

  const clearAllData = () => {
    if (window.confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
      localStorage.removeItem('freelanceClients');
      localStorage.removeItem('freelanceInvoices');
      localStorage.removeItem('freelanceProjects');
      localStorage.removeItem('freelancePayments');
      window.location.reload();
    }
  };

  const quickActions = [
    { icon: '🧹', label: 'Clear All Data', color: '#ef4444', action: clearAllData },
    { icon: '👤', label: 'Add Client', color: '#764ba2', action: () => window.location.href = '/clients' },
    { icon: '📊', label: 'View Reports', color: '#f093fb', action: () => window.location.href = '/reports' },
    { icon: '📄', label: 'Create Invoice', color: '#10b981', action: () => window.location.href = '/invoices' }
  ];

  return (
    <div className="fab-container">
      <div className={`fab-menu ${isOpen ? 'open' : ''}`}>
        {quickActions.map((action, index) => (
          <div
            key={index}
            className="fab-action"
            style={{ 
              animationDelay: `${index * 0.1}s`,
              '--action-color': action.color 
            }}
            onClick={action.action}
          >
            <div className="fab-action-icon" style={{ backgroundColor: action.color }}>
              {action.icon}
            </div>
            <span className="fab-action-label">{action.label}</span>
          </div>
        ))}
      </div>
      <button 
        className={`fab-main ${isOpen ? 'open' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className={`fab-icon ${isOpen ? 'open' : ''}`}>+</span>
      </button>
    </div>
  );
};

export default FloatingActionButton;
