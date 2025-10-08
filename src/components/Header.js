import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';
import NotificationBadge from './NotificationBadge';
import './Header.css';

const Header = ({ onSignOut }) => {
  const location = useLocation();

  const navItems = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/clients', label: 'Clients' },
    { path: '/projects', label: 'Projects' },
    { path: '/invoices', label: 'Invoices' },
    { path: '/payments', label: 'Payments' },
    { path: '/reports', label: 'Reports' },
    { path: '/admin', label: 'Admin' }
  ];

  return (
    <header className="header">
      <div className="header-content">
        <div className="logo">
          <h1>FreelanceDash</h1>
        </div>
        <div className="header-right">
          <nav className="navigation">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-link ${location.pathname === item.path ? 'active' : ''}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <NotificationBadge />
          <ThemeToggle />
          <button 
            onClick={onSignOut}
            className="sign-out-button"
            title="Sign Out"
          >
            Sign Out
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
