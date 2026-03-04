/**
 * API Service for Decentralized Authentication
 * Handles all communication with backend API
 */

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:3001/api";

/**
 * Authentication service for handling user registration, login, and account management
 */
class AuthService {
  /**
   * Register a new user
   * @param {string} username - Username to register
   * @param {string} password - Password
   * @returns {Promise<Object>} Registration response with transaction details
   */
  static async register(username, password) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        throw {
          status: response.status,
          ...data,
        };
      }

      return data;
    } catch (error) {
      console.error("Registration error:", error);
      throw error;
    }
  }

  /**
   * Login user with username and password
   * @param {string} username - Username
   * @param {string} password - Password
   * @returns {Promise<Object>} Login response with authentication status
   */
  static async login(username, password) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        throw {
          status: response.status,
          ...data,
        };
      }

      // Store user info in localStorage
      if (data.success) {
        localStorage.setItem(
          "user",
          JSON.stringify({
            username: data.data.username,
            authenticated: data.data.authenticated,
            loginTime: new Date().toISOString(),
          })
        );
      }

      return data;
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  }

  /**
   * Deactivate user account
   * @param {string} username - Username
   * @param {string} password - Password (required for verification)
   * @returns {Promise<Object>} Deactivation response
   */
  static async deactivateAccount(username, password) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/deactivate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        throw {
          status: response.status,
          ...data,
        };
      }

      // Clear user from localStorage
      if (data.success) {
        localStorage.removeItem("user");
      }

      return data;
    } catch (error) {
      console.error("Deactivation error:", error);
      throw error;
    }
  }

  /**
   * Get current user from localStorage
   * @returns {Object|null} Current user or null if not logged in
   */
  static getCurrentUser() {
    const userStr = localStorage.getItem("user");
    return userStr ? JSON.parse(userStr) : null;
  }

  /**
   * Clear user session
   */
  static logout() {
    localStorage.removeItem("user");
  }

  /**
   * Check if user is authenticated
   * @returns {boolean} True if user is authenticated
   */
  static isAuthenticated() {
    const user = this.getCurrentUser();
    return user && user.authenticated === true;
  }
}

export default AuthService;
