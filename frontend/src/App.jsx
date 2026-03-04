/**
 * Main App Component
 * Orchestrates the decentralized authentication system frontend
 */

import React, { useState, useEffect } from "react";
import Register from "./components/Register";
import Login from "./components/Login";
import AccountDeactivation from "./components/AccountDeactivation";
import AuthService from "./services/authService";
import "./App.css";

const PAGES = {
  LANDING: "landing",
  REGISTER: "register",
  LOGIN: "login",
  DASHBOARD: "dashboard",
};

const App = () => {
  const [currentPage, setCurrentPage] = useState(PAGES.LANDING);
  const [user, setUser] = useState(null);
  const [notification, setNotification] = useState(null);

  /**
   * Initialize user from localStorage
   */
  useEffect(() => {
    const currentUser = AuthService.getCurrentUser();
    if (currentUser && currentUser.authenticated) {
      setUser(currentUser);
      setCurrentPage(PAGES.DASHBOARD);
    }
  }, []);

  /**
   * Show notification
   */
  const showNotification = (message, type = "info") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  /**
   * Handle successful registration
   */
  const handleRegistrationSuccess = (data) => {
    showNotification(
      `Account registered! Transaction: ${data.txHash.substring(0, 10)}...`,
      "success"
    );
    setTimeout(() => setCurrentPage(PAGES.LOGIN), 2000);
  };

  /**
   * Handle successful login
   */
  const handleLoginSuccess = (data) => {
    setUser(data);
    setCurrentPage(PAGES.DASHBOARD);
    showNotification(`Welcome back, ${data.username}!`, "success");
  };

  /**
   * Handle successful account deactivation
   */
  const handleDeactivationSuccess = (data) => {
    showNotification(
      `Account deactivated. Transaction: ${data.txHash.substring(0, 10)}...`,
      "success"
    );
    setTimeout(() => {
      setUser(null);
      setCurrentPage(PAGES.LANDING);
    }, 2000);
  };

  /**
   * Handle logout
   */
  const handleLogout = () => {
    AuthService.logout();
    setUser(null);
    setCurrentPage(PAGES.LANDING);
    showNotification("Logged out successfully", "info");
  };

  /**
   * Render content based on current page
   */
  const renderPage = () => {
    switch (currentPage) {
      case PAGES.LANDING:
        return <LandingPage onNavigate={setCurrentPage} />;

      case PAGES.REGISTER:
        return (
          <Register onRegistrationSuccess={handleRegistrationSuccess} />
        );

      case PAGES.LOGIN:
        return <Login onLoginSuccess={handleLoginSuccess} />;

      case PAGES.DASHBOARD:
        return (
          <Dashboard
            user={user}
            onLogout={handleLogout}
            onDeactivate={() => setCurrentPage(`deactivate-${user.username}`)}
          />
        );

      default:
        // Handle account deactivation page
        if (currentPage.startsWith("deactivate-")) {
          const username = currentPage.split("-")[1];
          return (
            <AccountDeactivation
              username={username}
              onDeactivationSuccess={handleDeactivationSuccess}
            />
          );
        }
        return <LandingPage onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="app">
      {/* Notification */}
      {notification && (
        <Notification message={notification.message} type={notification.type} />
      )}

      {/* Page Content */}
      {renderPage()}

      {/* Footer */}
      {currentPage !== PAGES.DASHBOARD && (
        <Footer />
      )}
    </div>
  );
};

/**
 * Landing Page Component
 */
const LandingPage = ({ onNavigate }) => {
  return (
    <div className="landing-container">
      <div className="landing-content">
        <div className="landing-text">
          <h1>Decentralized Authentication</h1>
          <p>
            Secure, serverless login powered by blockchain and cryptography
          </p>

          <div className="features">
            <div className="feature">
              <div className="feature-icon">🔐</div>
              <h3>No Central Database</h3>
              <p>Your identity is secured by blockchain, not a company</p>
            </div>

            <div className="feature">
              <div className="feature-icon">🛡️</div>
              <h3>Client-Side Security</h3>
              <p>Password hashing happens locally using Argon2</p>
            </div>

            <div className="feature">
              <div className="feature-icon">✨</div>
              <h3>Full Control</h3>
              <p>You own your credentials completely</p>
            </div>

            <div className="feature">
              <div className="feature-icon">⚡</div>
              <h3>Gas-Efficient</h3>
              <p>Login is free, registration costs minimal gas</p>
            </div>
          </div>

          <div className="cta-buttons">
            <button
              onClick={() => onNavigate("register")}
              className="btn btn-primary btn-lg"
            >
              Create Account
            </button>
            <button
              onClick={() => onNavigate("login")}
              className="btn btn-secondary btn-lg"
            >
              Sign In
            </button>
          </div>
        </div>

        <div className="landing-diagram">
          <div className="diagram-box">
            <h3>Registration Flow</h3>
            <div className="flow-step">1. Validate Password</div>
            <div className="arrow">↓</div>
            <div className="flow-step">2. Generate Salt</div>
            <div className="arrow">↓</div>
            <div className="flow-step">3. Argon2 Hash</div>
            <div className="arrow">↓</div>
            <div className="flow-step">4. Keccak256 Hash</div>
            <div className="arrow">↓</div>
            <div className="flow-step">5. Store on Blockchain</div>
          </div>

          <div className="diagram-box">
            <h3>Login Flow</h3>
            <div className="flow-step">1. Get Salt (free)</div>
            <div className="arrow">↓</div>
            <div className="flow-step">2. Hash Password</div>
            <div className="arrow">↓</div>
            <div className="flow-step">3. Verify (free)</div>
            <div className="arrow">↓</div>
            <div className="flow-step">✓ Authenticated</div>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Dashboard Component
 */
const Dashboard = ({ user, onLogout, onDeactivate }) => {
  return (
    <div className="dashboard-container">
      <div className="dashboard-card">
        <h1>Welcome, {user.username}!</h1>

        <div className="dashboard-info">
          <div className="info-item">
            <label>Username</label>
            <span>{user.username}</span>
          </div>

          <div className="info-item">
            <label>Status</label>
            <span className="status-badge">Authenticated</span>
          </div>

          <div className="info-item">
            <label>Login Time</label>
            <span>{new Date(user.loginTime).toLocaleString()}</span>
          </div>
        </div>

        <div className="dashboard-actions">
          <button onClick={onLogout} className="btn btn-secondary">
            Logout
          </button>

          <button onClick={onDeactivate} className="btn btn-danger">
            Deactivate Account
          </button>
        </div>

        <div className="dashboard-info-box">
          <h3>How Your Account Works</h3>
          <ul>
            <li>Your password is stored as an immutable hash on the blockchain</li>
            <li>Only you know your password; we never store it</li>
            <li>Logging in requires you to reproduce the correct hash</li>
            <li>Your account is fully under your control</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

/**
 * Notification Component
 */
const Notification = ({ message, type }) => {
  return (
    <div className={`notification notification-${type}`}>
      <p>{message}</p>
    </div>
  );
};

/**
 * Footer Component
 */
const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-content">
        <p>&copy; 2026 Decentralized Authentication System</p>
        <p>
          Powered by blockchain and cryptography |{" "}
          <a href="#security">Security</a> |{" "}
          <a href="#privacy">Privacy</a>
        </p>
      </div>
    </footer>
  );
};

export default App;
