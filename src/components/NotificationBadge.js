import React, { useState, useEffect } from 'react';
import './NotificationBadge.css';

const NotificationBadge = () => {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Mock notifications
    const mockNotifications = [
      {
        id: 1,
        type: 'success',
        title: 'Payment Received',
        message: 'Invoice #INV-001 has been paid',
        time: '2 minutes ago',
        icon: '💰'
      },
      {
        id: 2,
        type: 'warning',
        title: 'Overdue Invoice',
        message: 'Invoice #INV-003 is 5 days overdue',
        time: '1 hour ago',
        icon: '⚠️'
      },
      {
        id: 3,
        type: 'info',
        title: 'New Client',
        message: 'John Doe has been added to your clients',
        time: '3 hours ago',
        icon: '👤'
      }
    ];
    setNotifications(mockNotifications);
  }, []);

  const unreadCount = notifications.length;

  return (
    <div className="notification-container">
      <button 
        className="notification-trigger"
        onClick={() => setIsOpen(!isOpen)}
      >
        🔔
        {unreadCount > 0 && (
          <span className="notification-badge">{unreadCount}</span>
        )}
      </button>
      
      {isOpen && (
        <div className="notification-dropdown">
          <div className="notification-header">
            <h3>Notifications</h3>
            <button 
              className="notification-close"
              onClick={() => setIsOpen(false)}
            >
              ✕
            </button>
          </div>
          <div className="notification-list">
            {notifications.map((notification) => (
              <div key={notification.id} className={`notification-item ${notification.type}`}>
                <div className="notification-icon">{notification.icon}</div>
                <div className="notification-content">
                  <div className="notification-title">{notification.title}</div>
                  <div className="notification-message">{notification.message}</div>
                  <div className="notification-time">{notification.time}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="notification-footer">
            <button className="notification-view-all">View All Notifications</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBadge;
