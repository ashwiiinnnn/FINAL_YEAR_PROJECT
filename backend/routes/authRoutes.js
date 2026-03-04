/**
 * Authentication Routes
 * Defines endpoints for registration, login, and account management
 */

const express = require("express");
const {
  register,
  login,
  deactivateAccount,
} = require("../controllers/authController");

const router = express.Router();

/**
 * POST /auth/register
 * Register a new user with username and password
 *
 * Request body:
 * {
 *   "username": "john_doe",
 *   "password": "SecurePass123!"
 * }
 *
 * Response (201 Created):
 * {
 *   "success": true,
 *   "message": "User registered successfully",
 *   "data": {
 *     "username": "john_doe",
 *     "transactionHash": "0x...",
 *     "blockNumber": 12345
 *   }
 * }
 */
router.post("/register", register);

/**
 * POST /auth/login
 * Verify user credentials and authenticate
 *
 * Request body:
 * {
 *   "username": "john_doe",
 *   "password": "SecurePass123!"
 * }
 *
 * Response (200 OK):
 * {
 *   "success": true,
 *   "message": "Login successful",
 *   "data": {
 *     "username": "john_doe",
 *     "authenticated": true
 *   }
 * }
 *
 * Response (401 Unauthorized):
 * {
 *   "success": false,
 *   "error": "Invalid username or password"
 * }
 */
router.post("/login", login);

/**
 * POST /auth/deactivate
 * Deactivate a user account (requires correct password)
 *
 * Request body:
 * {
 *   "username": "john_doe",
 *   "password": "SecurePass123!"
 * }
 *
 * Response (200 OK):
 * {
 *   "success": true,
 *   "message": "Account deactivated successfully",
 *   "data": {
 *     "username": "john_doe",
 *     "transactionHash": "0x...",
 *     "blockNumber": 12346
 *   }
 * }
 *
 * Response (401 Unauthorized):
 * {
 *   "success": false,
 *   "error": "Invalid password"
 * }
 */
router.post("/deactivate", deactivateAccount);

module.exports = router;
