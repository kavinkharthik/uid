import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import Clients from './components/Clients';
import Projects from './components/Projects';
import Invoices from './components/Invoices';
import Payments from './components/Payments';
import Reports from './components/Reports';
import SignIn from './components/SignIn';
import SignUp from './components/SignUp';
import AdminPanel from './components/AdminPanel';
import './App.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const API_BASE_URL = 'http://localhost:5001/api';

  useEffect(() => {
    // Check if user is authenticated on app load
    const user = localStorage.getItem('user');
    if (user) {
      try {
        const userData = JSON.parse(user);
        setIsAuthenticated(userData.isAuthenticated || false);
      } catch (error) {
        console.error('Error parsing user data:', error);
        localStorage.removeItem('user');
      }
    }
    setIsLoading(false);
  }, []);

  // Heartbeat to keep lastActive updated while user is using the app
  useEffect(() => {
    if (!isAuthenticated) return;

    const userStr = localStorage.getItem('user');
    if (!userStr) return;
    let token = null;
    try {
      token = JSON.parse(userStr)?.token;
    } catch (_) {}
    if (!token) return;

    const sendHeartbeat = () => {
      fetch(`${API_BASE_URL}/auth/heartbeat`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }).catch(() => {});
    };

    // send immediately, then every 60s
    sendHeartbeat();
    const id = setInterval(sendHeartbeat, 60 * 1000);
    return () => clearInterval(id);
  }, [isAuthenticated]);

  const handleSignOut = () => {
    localStorage.removeItem('user');
    setIsAuthenticated(false);
  };

  // Protected Route Component
  const ProtectedRoute = ({ children }) => {
    if (isLoading) {
      return (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading...</p>
        </div>
      );
    }
    return isAuthenticated ? children : <Navigate to="/signin" replace />;
  };

  // Public Route Component (redirect to dashboard if already authenticated)
  const PublicRoute = ({ children }) => {
    if (isLoading) {
      return (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading...</p>
        </div>
      );
    }
    return isAuthenticated ? <Navigate to="/dashboard" replace /> : children;
  };

  return (
    <Router>
      <div className="App">
        <Routes>
          {/* Public Routes */}
          <Route 
            path="/signin" 
            element={
              <PublicRoute>
                <SignIn />
              </PublicRoute>
            } 
          />
          <Route 
            path="/signup" 
            element={
              <PublicRoute>
                <SignUp />
              </PublicRoute>
            } 
          />
          
          {/* Protected Routes */}
          <Route 
            path="/" 
            element={
              <ProtectedRoute>
                <div>
                  <Header onSignOut={handleSignOut} />
                  <main className="main-content">
                    <Dashboard />
                  </main>
                </div>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <div>
                  <Header onSignOut={handleSignOut} />
                  <main className="main-content">
                    <Dashboard />
                  </main>
                </div>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/clients" 
            element={
              <ProtectedRoute>
                <div>
                  <Header onSignOut={handleSignOut} />
                  <main className="main-content">
                    <Clients />
                  </main>
                </div>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/projects" 
            element={
              <ProtectedRoute>
                <div>
                  <Header onSignOut={handleSignOut} />
                  <main className="main-content">
                    <Projects />
                  </main>
                </div>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/invoices" 
            element={
              <ProtectedRoute>
                <div>
                  <Header onSignOut={handleSignOut} />
                  <main className="main-content">
                    <Invoices />
                  </main>
                </div>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/payments" 
            element={
              <ProtectedRoute>
                <div>
                  <Header onSignOut={handleSignOut} />
                  <main className="main-content">
                    <Payments />
                  </main>
                </div>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/reports" 
            element={
              <ProtectedRoute>
                <div>
                  <Header onSignOut={handleSignOut} />
                  <main className="main-content">
                    <Reports />
                  </main>
                </div>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute>
                <div>
                  <Header onSignOut={handleSignOut} />
                  <main className="main-content">
                    <AdminPanel />
                  </main>
                </div>
              </ProtectedRoute>
            } 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;