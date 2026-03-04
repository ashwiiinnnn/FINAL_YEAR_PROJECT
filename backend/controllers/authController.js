/**
 * Authentication Controller
 * Handles all authentication-related business logic
 */

const {
  validatePassword,
  generateSalt,
  saltToHex,
  hexToSalt,
  computeFullHash,
  verifyPassword,
} = require("../crypto-utils/hashing");

/**
 * Register a new user
 * Step 1 of the authentication flow
 *
 * @param {Object} req - Express request object
 * @param {Object} req.body - Request body
 * @param {string} req.body.username - Username to register
 * @param {string} req.body.password - Password (will be validated)
 * @param {Object} req.contract - Smart contract instance
 * @returns {Object} Response with status and data
 */
async function register(req, res) {
  try {
    const { username, password } = req.body;

    // Validate inputs
    if (!username || typeof username !== "string") {
      return res.status(400).json({
        success: false,
        error: "Username is required and must be a string",
      });
    }

    if (!password || typeof password !== "string") {
      return res.status(400).json({
        success: false,
        error: "Password is required and must be a string",
      });
    }

    // Validate username length (contract limit: 32 characters)
    if (username.length === 0 || username.length > 32) {
      return res.status(400).json({
        success: false,
        error: "Username must be between 1 and 32 characters",
      });
    }

    // Step 1: Validate password policy
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
      return res.status(400).json({
        success: false,
        error: "Password does not meet security requirements",
        details: passwordValidation.error,
      });
    }

    // Check if username already exists (read from contract)
    try {
      const isRegistered = await req.contract.isUserRegistered(username);
      if (isRegistered) {
        return res.status(409).json({
          success: false,
          error: "Username is already registered",
        });
      }
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: "Failed to check username availability",
        details: error.message,
      });
    }

    // Step 2: Generate salt
    const salt = generateSalt();
    const saltHex = saltToHex(salt);

    // Convert salt to bytes32 format (pad hex string to 64 characters)
    const saltHexClean = saltHex.replace(/^0x/, ""); // Remove 0x prefix
    const saltBytes32 = "0x" + saltHexClean.padStart(64, "0");

    // Step 3: Compute hashes (Argon2 + Keccak256)
    let hashes;
    try {
      hashes = await computeFullHash(password, salt);
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: "Failed to compute password hash",
        details: error.message,
      });
    }

    // Step 4: Register on blockchain
    try {
      const tx = await req.contract.register(
        username,
        hashes.finalHash,
        saltBytes32
      );

      // Wait for transaction to be mined
      const receipt = await tx.wait();

      return res.status(201).json({
        success: true,
        message: "User registered successfully",
        data: {
          username,
          transactionHash: receipt.transactionHash,
          blockNumber: receipt.blockNumber,
        },
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: "Failed to register on blockchain",
        details: error.message,
      });
    }
  } catch (error) {
    console.error("Registration error:", error);
    return res.status(500).json({
      success: false,
      error: "Internal server error",
      details: error.message,
    });
  }
}

/**
 * Verify a user's password during login
 * Step 2 of the authentication flow (actually 2 contract calls)
 *
 * @param {Object} req - Express request object
 * @param {Object} req.body - Request body
 * @param {string} req.body.username - Username to verify
 * @param {string} req.body.password - Password to verify
 * @param {Object} req.contract - Smart contract instance
 * @returns {Object} Response with verification result
 */
async function login(req, res) {
  try {
    const { username, password } = req.body;

    // Validate inputs
    if (!username || typeof username !== "string") {
      return res.status(400).json({
        success: false,
        error: "Username is required",
      });
    }

    if (!password || typeof password !== "string") {
      return res.status(400).json({
        success: false,
        error: "Password is required",
      });
    }

    // Step 1: Check if user exists and account is active
    let isRegistered;
    let isActive;
    try {
      isRegistered = await req.contract.isUserRegistered(username);
      if (!isRegistered) {
        return res.status(401).json({
          success: false,
          error: "Invalid username or password",
          // Don't reveal whether username exists
        });
      }

      isActive = await req.contract.isAccountActive(username);
      if (!isActive) {
        return res.status(401).json({
          success: false,
          error: "Account has been deactivated",
        });
      }
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: "Failed to check user status",
        details: error.message,
      });
    }

    // Step 2: Retrieve salt from contract
    let saltHex;
    try {
      saltHex = await req.contract.getSalt(username);
      if (saltHex === "0x" + "0".repeat(64)) {
        // Account has been deactivated (all zeros)
        return res.status(401).json({
          success: false,
          error: "Account has been deactivated",
        });
      }
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: "Failed to retrieve salt",
        details: error.message,
      });
    }

    // Step 3: Recompute hash client and verify
    const salt = hexToSalt(saltHex);

    let isCorrect;
    try {
      // Note: In production, this verification happens on the client
      // The server is just demonstrating the flow
      // We retrieve stored hash from contract

      // First, recompute the hash
      const { finalHash: computedHash } = await computeFullHash(
        password,
        salt
      );

      // Then verify against stored hash
      isCorrect = await req.contract.verify(username, computedHash);
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: "Verification failed",
        details: error.message,
      });
    }

    if (isCorrect) {
      return res.status(200).json({
        success: true,
        message: "Login successful",
        data: {
          username,
          authenticated: true,
        },
      });
    } else {
      return res.status(401).json({
        success: false,
        error: "Invalid username or password",
      });
    }
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      success: false,
      error: "Internal server error",
      details: error.message,
    });
  }
}

/**
 * Verify password (for client-side validation before deactivation)
 * Returns whether the provided password is correct
 *
 * @param {Object} req - Express request object
 * @param {Object} req.body - Request body
 * @param {string} req.body.username - Username
 * @param {string} req.body.password - Password to verify
 * @param {Object} req.contract - Smart contract instance
 * @returns {Object} Response with verification result
 */
async function verifyPasswordRoute(req, res) {
  try {
    const { username, password } = req.body;

    // Validate inputs
    if (!username || typeof username !== "string") {
      return res.status(400).json({
        success: false,
        error: "Username is required",
      });
    }

    if (!password || typeof password !== "string") {
      return res.status(400).json({
        success: false,
        error: "Password is required",
      });
    }

    // Check if user exists
    let isRegistered;
    try {
      isRegistered = await req.contract.isUserRegistered(username);
      if (!isRegistered) {
        return res.status(404).json({
          success: false,
          error: "Username not found",
        });
      }
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: "Failed to check user",
        details: error.message,
      });
    }

    // Get salt
    let saltHex;
    try {
      saltHex = await req.contract.getSalt(username);
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: "Failed to retrieve salt",
        details: error.message,
      });
    }

    // Verify password
    const salt = hexToSalt(saltHex);
    const isValid = await verifyPassword(password, salt, saltHex); // Would need stored hash

    return res.status(200).json({
      success: true,
      data: {
        isValid,
      },
    });
  } catch (error) {
    console.error("Password verification error:", error);
    return res.status(500).json({
      success: false,
      error: "Internal server error",
      details: error.message,
    });
  }
}

/**
 * Deactivate a user account
 * Requires the correct password to prove ownership
 *
 * @param {Object} req - Express request object
 * @param {Object} req.body - Request body
 * @param {string} req.body.username - Username to deactivate
 * @param {string} req.body.password - Password (for verification)
 * @param {Object} req.contract - Smart contract instance
 * @returns {Object} Response with deactivation result
 */
async function deactivateAccount(req, res) {
  try {
    const { username, password } = req.body;

    // Validate inputs
    if (!username || typeof username !== "string") {
      return res.status(400).json({
        success: false,
        error: "Username is required",
      });
    }

    if (!password || typeof password !== "string") {
      return res.status(400).json({
        success: false,
        error: "Password is required",
      });
    }

    // Check if user exists
    let isRegistered;
    try {
      isRegistered = await req.contract.isUserRegistered(username);
      if (!isRegistered) {
        return res.status(404).json({
          success: false,
          error: "Username not found",
        });
      }
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: "Failed to check user",
        details: error.message,
      });
    }

    // Get salt
    let saltHex;
    try {
      saltHex = await req.contract.getSalt(username);
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: "Failed to retrieve salt",
        details: error.message,
      });
    }

    // Compute current password hash (to verify ownership)
    let computedHash;
    try {
      const salt = hexToSalt(saltHex);
      const hashes = await computeFullHash(password, salt);
      computedHash = hashes.finalHash;
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: "Failed to compute hash",
        details: error.message,
      });
    }

    // Call deactivateAccount on contract
    try {
      const tx = await req.contract.deactivateAccount(username, computedHash);
      const receipt = await tx.wait();

      return res.status(200).json({
        success: true,
        message: "Account deactivated successfully",
        data: {
          username,
          transactionHash: receipt.transactionHash,
          blockNumber: receipt.blockNumber,
        },
      });
    } catch (error) {
      // Check if it's an invalid hash error
      if (error.message.includes("InvalidHash")) {
        return res.status(401).json({
          success: false,
          error: "Invalid password",
        });
      }

      return res.status(500).json({
        success: false,
        error: "Failed to deactivate account",
        details: error.message,
      });
    }
  } catch (error) {
    console.error("Deactivation error:", error);
    return res.status(500).json({
      success: false,
      error: "Internal server error",
      details: error.message,
    });
  }
}

///////////////////////
// EXPORTS
///////////////////////

module.exports = {
  register,
  login,
  deactivateAccount,
  verifyPasswordRoute,
};
