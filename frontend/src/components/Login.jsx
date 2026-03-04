/**
 * Login Component
 * Handles user authentication
 */

import React, { useState } from "react";
import AuthService from "../services/authService";
import "../styles/forms.css";

const Login = ({ onLoginSuccess }) => {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  /**
   * Handle input change
   */
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear errors when user starts typing
    if (error) {
      setError("");
    }
  };

  /**
   * Handle remember me checkbox
   */
  const handleRememberMeChange = (e) => {
    setRememberMe(e.target.checked);
  };

  /**
   * Handle form submission
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Validation
    if (!formData.username.trim()) {
      setError("Username is required");
      return;
    }

    if (!formData.password) {
      setError("Password is required");
      return;
    }

    setLoading(true);

    try {
      const response = await AuthService.login(
        formData.username.trim(),
        formData.password
      );

      if (response.success) {
        // Store remember me preference
        if (rememberMe) {
          localStorage.setItem(
            "rememberMe",
            JSON.stringify({
              username: formData.username.trim(),
              timestamp: new Date().toISOString(),
            })
          );
        } else {
          localStorage.removeItem("rememberMe");
        }

        setFormData({ username: "", password: "" });

        // Notify parent component of successful login
        if (onLoginSuccess) {
          onLoginSuccess({
            username: response.data.username,
            authenticated: response.data.authenticated,
          });
        }
      }
    } catch (err) {
      // Be vague about login failures for security
      setError(err.error || "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  /**
   * Prefill username if remember me was enabled
   */
  React.useEffect(() => {
    const rememberMeData = localStorage.getItem("rememberMe");
    if (rememberMeData) {
      const { username } = JSON.parse(rememberMeData);
      setFormData((prev) => ({ ...prev, username }));
      setRememberMe(true);
    }
  }, []);

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1 className="auth-title">Sign In</h1>

        <form onSubmit={handleSubmit} className="auth-form">
          {/* Username Field */}
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              name="username"
              value={formData.username}
              onChange={handleInputChange}
              placeholder="Enter your username"
              disabled={loading}
              autoComplete="username"
            />
          </div>

          {/* Password Field */}
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              placeholder="Enter your password"
              disabled={loading}
              autoComplete="current-password"
            />
          </div>

          {/* Remember Me Checkbox */}
          <div className="form-group checkbox">
            <input
              id="rememberMe"
              type="checkbox"
              name="rememberMe"
              checked={rememberMe}
              onChange={handleRememberMeChange}
              disabled={loading}
            />
            <label htmlFor="rememberMe">Remember me</label>
          </div>

          {/* Error Message */}
          {error && <div className="alert alert-error">{error}</div>}

          {/* Submit Button */}
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading || !formData.username || !formData.password}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        {/* Info Section */}
        <div className="auth-info">
          <h3>How it Works</h3>
          <ol>
            <li>Your password is hashed locally using Argon2</li>
            <li>The client retrieves your salt from the blockchain</li>
            <li>Password is verified against the stored hash</li>
            <li>No passwords are ever transmitted or stored on servers</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default Login;
