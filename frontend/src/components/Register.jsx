/**
 * Registration Component
 * Handles user registration with password validation
 */

import React, { useState } from "react";
import AuthService from "../services/authService";
import "../styles/forms.css"; // Styles for forms

const REQUIREMENTS = {
  minLength: "At least 8 characters",
  uppercase: "At least one uppercase letter",
  lowercase: "At least one lowercase letter",
  digit: "At least one digit",
  special: "At least one special character (!@#$%^&*...)",
};

const Register = ({ onRegistrationSuccess }) => {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    confirmPassword: "",
  });

  const [passwordRequirements, setPasswordRequirements] = useState({
    minLength: false,
    uppercase: false,
    lowercase: false,
    digit: false,
    special: false,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  /**
   * Validate password requirements on input change
   */
  const validatePasswordRequirements = (password) => {
    setPasswordRequirements({
      minLength: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      digit: /[0-9]/.test(password),
      special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password),
    });
  };

  /**
   * Check if all password requirements are met
   */
  const isPasswordValid = Object.values(passwordRequirements).every(
    (req) => req === true
  );

  /**
   * Handle input change
   */
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    if (name === "password") {
      validatePasswordRequirements(value);
    }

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
   * Handle form submission
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Validation
    if (!formData.username.trim()) {
      setError("Username is required");
      return;
    }

    if (formData.username.length > 32) {
      setError("Username must be at most 32 characters");
      return;
    }

    if (!isPasswordValid) {
      setError("Password does not meet security requirements");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const response = await AuthService.register(
        formData.username.trim(),
        formData.password
      );

      if (response.success) {
        setSuccess(response.message);
        setFormData({ username: "", password: "", confirmPassword: "" });
        setPasswordRequirements({
          minLength: false,
          uppercase: false,
          lowercase: false,
          digit: false,
          special: false,
        });

        // Notify parent component of successful registration
        if (onRegistrationSuccess) {
          onRegistrationSuccess({
            username: response.data.username,
            txHash: response.data.transactionHash,
          });
        }
      }
    } catch (err) {
      setError(err.error || err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1 className="auth-title">Create Account</h1>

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
              placeholder="Choose a username"
              disabled={loading}
              maxLength={32}
            />
            <small className="char-count">
              {formData.username.length}/32
            </small>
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
              placeholder="Create a strong password"
              disabled={loading}
            />

            {/* Password Requirements Checklist */}
            <div className="password-requirements">
              <div className={`req ${passwordRequirements.minLength ? "met" : ""}`}>
                <span className="icon">{passwordRequirements.minLength ? "✓" : "○"}</span>
                {REQUIREMENTS.minLength}
              </div>
              <div className={`req ${passwordRequirements.uppercase ? "met" : ""}`}>
                <span className="icon">{passwordRequirements.uppercase ? "✓" : "○"}</span>
                {REQUIREMENTS.uppercase}
              </div>
              <div className={`req ${passwordRequirements.lowercase ? "met" : ""}`}>
                <span className="icon">{passwordRequirements.lowercase ? "✓" : "○"}</span>
                {REQUIREMENTS.lowercase}
              </div>
              <div className={`req ${passwordRequirements.digit ? "met" : ""}`}>
                <span className="icon">{passwordRequirements.digit ? "✓" : "○"}</span>
                {REQUIREMENTS.digit}
              </div>
              <div className={`req ${passwordRequirements.special ? "met" : ""}`}>
                <span className="icon">{passwordRequirements.special ? "✓" : "○"}</span>
                {REQUIREMENTS.special}
              </div>
            </div>
          </div>

          {/* Confirm Password Field */}
          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              id="confirmPassword"
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleInputChange}
              placeholder="Confirm your password"
              disabled={loading}
            />
            {formData.confirmPassword && formData.password !== formData.confirmPassword && (
              <small className="error-text">Passwords do not match</small>
            )}
          </div>

          {/* Error Message */}
          {error && <div className="alert alert-error">{error}</div>}

          {/* Success Message */}
          {success && (
            <div className="alert alert-success">
              <strong>{success}</strong>
              <p>You can now log in with your credentials.</p>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading || !isPasswordValid || !formData.username}
          >
            {loading ? "Creating account..." : "Register"}
          </button>
        </form>

        {/* Info Section */}
        <div className="auth-info">
          <h3>Security Notice</h3>
          <ul>
            <li>Your password is never stored on any server</li>
            <li>Only a cryptographic hash is stored on the blockchain</li>
            <li>Your identity is fully under your control</li>
            <li>Use a strong, unique password</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Register;
