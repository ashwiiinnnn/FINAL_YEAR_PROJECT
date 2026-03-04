/**
 * Account Deactivation Component
 * Allows users to deactivate their account
 */

import React, { useState } from "react";
import AuthService from "../services/authService";
import "../styles/forms.css";

const AccountDeactivation = ({ username, onDeactivationSuccess }) => {
  const [formData, setFormData] = useState({
    password: "",
    confirmDeactivation: false,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showWarning, setShowWarning] = useState(false);

  /**
   * Handle input change
   */
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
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

    // Validation
    if (!formData.password) {
      setError("Password is required to deactivate account");
      return;
    }

    if (!formData.confirmDeactivation) {
      setError("You must confirm account deactivation");
      return;
    }

    setLoading(true);

    try {
      const response = await AuthService.deactivateAccount(
        username,
        formData.password
      );

      if (response.success) {
        setFormData({ password: "", confirmDeactivation: false });
        setShowWarning(false);

        // Notify parent component of successful deactivation
        if (onDeactivationSuccess) {
          onDeactivationSuccess({
            username,
            txHash: response.data.transactionHash,
          });
        }
      }
    } catch (err) {
      setError(err.error || err.message || "Deactivation failed");
    } finally {
      setLoading(false);
    }
  };

  if (!showWarning) {
    return (
      <div className="auth-container">
        <div className="auth-card warning-card">
          <h1 className="auth-title">Deactivate Account</h1>

          <div className="warning-content">
            <div className="warning-icon">⚠️</div>

            <h2>This action cannot be undone</h2>

            <div className="warning-list">
              <h3>What happens when you deactivate your account:</h3>
              <ul>
                <li>Your account will be permanently disabled</li>
                <li>You will not be able to log in with this username</li>
                <li>Your account data will remain on the blockchain (immutable)</li>
                <li>You cannot recover or reactivate this account</li>
              </ul>
            </div>

            <p className="warning-text">
              If you have any doubts, we recommend keeping your account active.
            </p>

            <button
              onClick={() => setShowWarning(true)}
              className="btn btn-danger"
            >
              I want to deactivate my account
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-card danger-card">
        <h1 className="auth-title">Confirm Account Deactivation</h1>

        <form onSubmit={handleSubmit} className="auth-form">
          {/* Password Field */}
          <div className="form-group">
            <label htmlFor="password">Enter your password to confirm</label>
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
            <small>
              We need your password to verify you own this account
            </small>
          </div>

          {/* Confirmation Checkbox */}
          <div className="form-group checkbox-large">
            <input
              id="confirmDeactivation"
              type="checkbox"
              name="confirmDeactivation"
              checked={formData.confirmDeactivation}
              onChange={handleInputChange}
              disabled={loading}
            />
            <label htmlFor="confirmDeactivation">
              I understand that this action is permanent and cannot be undone.
              I want to deactivate my account.
            </label>
          </div>

          {/* Error Message */}
          {error && <div className="alert alert-error">{error}</div>}

          {/* Warning Alert */}
          <div className="alert alert-warning">
            <strong>Last Warning:</strong> Deactivating your account is
            permanent. You will not be able to recover it.
          </div>

          {/* Action Buttons */}
          <div className="button-group">
            <button
              type="button"
              onClick={() => setShowWarning(false)}
              className="btn btn-secondary"
              disabled={loading}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="btn btn-danger"
              disabled={
                loading ||
                !formData.password ||
                !formData.confirmDeactivation
              }
            >
              {loading ? "Deactivating..." : "Permanently Deactivate"}
            </button>
          </div>
        </form>

        {/* Info Section */}
        <div className="auth-info">
          <h3>Technical Details</h3>
          <ul>
            <li>Your hash and salt will be overwritten with zero values</li>
            <li>No password will ever match your account again</li>
            <li>The blockchain stores this immutable change</li>
            <li>Account data cannot be recovered or restored</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AccountDeactivation;
