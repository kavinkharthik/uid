import React, { useEffect, useState } from 'react';
import './AdminPanel.css';

const API_BASE_URL = 'http://localhost:5001/api';

const AdminPanel = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const getAuthToken = () => {
    const user = localStorage.getItem('user');
    if (!user) return null;
    try { return JSON.parse(user)?.token || null; } catch (_) { return null; }
  };

  useEffect(() => {
    const abort = new AbortController();
    const token = getAuthToken();
    const fetchStats = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await fetch(`${API_BASE_URL}/admin/stats`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          signal: abort.signal
        });
        const data = await res.json();
        if (data?.success) {
          setStats(data.data);
        } else {
          setError(data?.message || 'Failed to load stats');
        }
      } catch (e) {
        if (e.name !== 'AbortError') {
          setError('Error loading stats');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
    return () => abort.abort();
  }, []);

  return (
    <div className="admin">
      <div className="admin-header">
        <h1>Admin</h1>
        <p>Overview of system metrics</p>
      </div>

      <div className="admin-content">
        {loading && <div className="admin-loading">Loading...</div>}
        {error && !loading && (
          <div className="admin-error">
            <span>{error}</span>
          </div>
        )}
        {!loading && !error && stats && (
          <div className="admin-stats">
            <div className="admin-card">
              <div className="admin-card-title">Total Users</div>
              <div className="admin-card-value">{stats.totalUsers ?? 0}</div>
            </div>
            <div className="admin-card">
              <div className="admin-card-title">Active Users</div>
              <div className="admin-card-value">{stats.activeUsers ?? 0}</div>
            </div>
            <div className="admin-card">
              <div className="admin-card-title">Admin Users</div>
              <div className="admin-card-value">{stats.adminUsers ?? 0}</div>
            </div>
            <div className="admin-card">
              <div className="admin-card-title">Online (10m)</div>
              <div className="admin-card-value">{stats.onlineUsers ?? 0}</div>
            </div>
            <div className="admin-card">
              <div className="admin-card-title">New Users (30d)</div>
              <div className="admin-card-value">{stats.newUsers ?? 0}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;


