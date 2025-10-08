import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import FloatingActionButton from './FloatingActionButton';
import ParticleBackground from './ParticleBackground';
import LoadingSpinner from './LoadingSpinner';
import './Dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [animatedCards, setAnimatedCards] = useState([]);

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isLoading) {
      // Animate cards in sequence
      metricCards.forEach((_, index) => {
        setTimeout(() => {
          setAnimatedCards(prev => [...prev, index]);
        }, index * 200);
      });
    }
  }, [isLoading]);

  const metricCards = [
    {
      title: 'TOTAL CLIENTS',
      value: '12',
      buttonText: 'View Clients →',
      route: '/clients',
      icon: '👥',
      color: '#10b981',
      progress: 85,
      trend: '+12%',
      trendUp: true
    },
    {
      title: 'ACTIVE PROJECTS',
      value: '5',
      buttonText: 'View Projects →',
      route: '/projects',
      icon: '🚀',
      color: '#764ba2',
      progress: 65,
      trend: '+8%',
      trendUp: true
    },
    {
      title: 'OVERDUE INVOICES',
      value: '3',
      buttonText: 'View Invoices →',
      route: '/invoices',
      icon: '⚠️',
      color: '#f093fb',
      progress: 25,
      trend: '-15%',
      trendUp: false
    },
    {
      title: 'TOTAL REVENUE (PAID)',
      value: '$54,320',
      buttonText: 'View Reports →',
      route: '/reports',
      icon: '💰',
      color: '#f5576c',
      progress: 92,
      trend: '+24%',
      trendUp: true
    }
  ];

  const handleCardClick = (route) => {
    navigate(route);
  };

  const clearAllData = () => {
    if (window.confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
      localStorage.removeItem('freelanceClients');
      localStorage.removeItem('freelanceInvoices');
      localStorage.removeItem('freelanceProjects');
      localStorage.removeItem('freelancePayments');
      window.location.reload();
    }
  };

  if (isLoading) {
    return (
      <div className="dashboard">
        <div className="dashboard-container">
          <div className="loading-screen">
            <LoadingSpinner size="large" />
            <h2>Loading Dashboard...</h2>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <ParticleBackground />
      <div className="dashboard-container">
        <h1 className="dashboard-title">Dashboard</h1>
        <div className="metrics-grid">
          {metricCards.map((card, index) => (
            <div 
              key={index} 
              className={`metric-card ${animatedCards.includes(index) ? 'animate-in' : ''}`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="metric-header">
                <div className="metric-icon" style={{ backgroundColor: card.color }}>
                  {card.icon}
                </div>
                <div className="metric-header-text">
                  <h3 className="metric-title">{card.title}</h3>
                  <div className={`metric-trend ${card.trendUp ? 'trend-up' : 'trend-down'}`}>
                    {card.trendUp ? '↗️' : '↘️'} {card.trend}
                  </div>
                </div>
              </div>
              <div className="metric-value">{card.value}</div>
              <div className="progress-container">
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ 
                      width: `${card.progress}%`,
                      background: `linear-gradient(90deg, ${card.color}, ${card.color}dd)`
                    }}
                  ></div>
                </div>
                <span className="progress-text">{card.progress}%</span>
              </div>
              <button 
                className="metric-button"
                onClick={() => handleCardClick(card.route)}
                style={{ background: `linear-gradient(135deg, ${card.color}, ${card.color}dd)` }}
              >
                {card.buttonText}
              </button>
            </div>
          ))}
        </div>
      </div>
      <FloatingActionButton />
    </div>
  );
};

export default Dashboard;
