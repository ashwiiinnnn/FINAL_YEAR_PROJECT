/**
 * Cryptographic utilities for decentralized authentication system
 * Handles password validation, salt generation, and secure hashing
 */

const argon2 = require("argon2");
const { keccak256, toUtf8Bytes } = require("ethers");
const crypto = require("crypto");

///////////////////////
// PASSWORD VALIDATION
///////////////////////

/**
 * Validates password meets security requirements
 * Requirements:
 * - Minimum 8 characters
 * - At least one uppercase letter
 * - At least one lowercase letter
 * - At least one digit
 * - At least one special character
 * - Maximum 128 characters
 *
 * @param {string} password - The password to validate
 * @returns {object} { isValid: boolean, error: string|null }
 */
function validatePassword(password) {
  const errors = [];

  if (!password || typeof password !== "string") {
    return { isValid: false, error: "Password must be a non-empty string" };
  }

  if (password.length < 8) {
    errors.push("Password must be at least 8 characters long");
  }

  if (password.length > 128) {
    errors.push("Password must be at most 128 characters long");
  }

  if (!/[A-Z]/.test(password)) {
    errors.push("Password must contain at least one uppercase letter");
  }

  if (!/[a-z]/.test(password)) {
    errors.push("Password must contain at least one lowercase letter");
  }

  if (!/[0-9]/.test(password)) {
    errors.push("Password must contain at least one digit");
  }

  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    errors.push("Password must contain at least one special character");
  }

  if (errors.length > 0) {
    return { isValid: false, error: errors.join("; ") };
  }

  return { isValid: true, error: null };
}

///////////////////////
// SALT GENERATION
///////////////////////

/**
 * Generates a cryptographically secure random salt
 * Returns a 16-byte (128-bit) salt as Buffer
 *
 * @returns {Buffer} Random salt bytes
 */
function generateSalt() {
  return crypto.randomBytes(16);
}

/**
 * Converts salt Buffer to hex string (with 0x prefix)
 * @param {Buffer} salt - The salt buffer
 * @returns {string} Hex string representation
 */
function saltToHex(salt) {
  return "0x" + salt.toString("hex");
}

/**
 * Converts hex string back to Buffer
 * @param {string} hexString - Hex string (with or without 0x prefix)
 * @returns {Buffer} Salt buffer
 */
function hexToSalt(hexString) {
  const cleanHex = hexString.startsWith("0x") ? hexString.slice(2) : hexString;
  return Buffer.from(cleanHex, "hex");
}

///////////////////////
// ARGON2 HASHING
///////////////////////

/**
 * Computes Argon2id hash of password with given salt
 * This is the "slow hash" - memory-hard and resistant to brute force
 *
 * @param {string} password - The password to hash
 * @param {Buffer|string} salt - The salt (Buffer or hex string)
 * @returns {Promise<Buffer>} The Argon2 hash as Buffer (raw format)
 */
async function computeArgon2(password, salt) {
  // Convert salt to Buffer if it's a hex string
  const saltBuffer = typeof salt === "string" ? hexToSalt(salt) : salt;

  try {
    const hash = await argon2.hash(password, {
      type: argon2.argon2id,
      salt: saltBuffer,
      raw: true,
    });

    return hash;
  } catch (error) {
    throw new Error(`Argon2 hashing failed: ${error.message}`);
  }
}

///////////////////////
// KECCAK256 HASHING
///////////////////////

/**
 * Computes Keccak256 hash of data
 * This is the "fast hash" - simple and blockchain-compatible
 *
 * @param {Buffer|Uint8Array|string} data - Data to hash
 * @returns {string} Keccak256 hash as hex string (with 0x prefix)
 */
function computeKeccak256(data) {
  try {
    // Handle different input types
    if (Buffer.isBuffer(data) || data instanceof Uint8Array) {
      return keccak256(data);
    } else if (typeof data === "string") {
      return keccak256(toUtf8Bytes(data));
    } else {
      throw new Error("Invalid data type for hashing");
    }
  } catch (error) {
    throw new Error(`Keccak256 hashing failed: ${error.message}`);
  }
}

///////////////////////
// COMPLETE HASHING FLOW
///////////////////////

/**
 * Computes the complete hash chain: Argon2 → Keccak256
 * This is what gets stored on the blockchain
 *
 * @param {string} password - The password to hash
 * @param {Buffer|string} salt - The salt
 * @returns {Promise<object>} Object with:
 *   - slowHash: The Argon2 result (hex string with 0x prefix)
 *   - finalHash: The Keccak256 of slowHash (blockchain-compatible)
 */
async function computeFullHash(password, salt) {
  try {
    // Step 1: Compute Argon2
    const argon2Result = await computeArgon2(password, salt);

    // Step 2: Compute Keccak256 of Argon2 result
    const finalHash = computeKeccak256(argon2Result);

    // Convert Argon2 result to hex for reference
    const slowHashHex = "0x" + argon2Result.toString("hex");

    return {
      slowHash: slowHashHex,
      finalHash: finalHash,
    };
  } catch (error) {
    throw new Error(`Full hash computation failed: ${error.message}`);
  }
}

///////////////////////
// VERIFICATION HELPER
///////////////////////

/**
 * Verifies a password against stored hashes
 * Used during login to check if provided password is correct
 *
 * @param {string} password - The password to verify
 * @param {string|Buffer} salt - The stored salt
 * @param {string} expectedFinalHash - The stored final hash from blockchain
 * @returns {Promise<boolean>} true if password is correct, false otherwise
 */
async function verifyPassword(password, salt, expectedFinalHash) {
  try {
    const { finalHash } = await computeFullHash(password, salt);
    return finalHash.toLowerCase() === expectedFinalHash.toLowerCase();
  } catch (error) {
    console.error("Password verification failed:", error.message);
    return false;
  }
}

///////////////////////
// EXPORTS
///////////////////////

module.exports = {
  // Password validation
  validatePassword,

  // Salt operations
  generateSalt,
  saltToHex,
  hexToSalt,

  // Hashing functions
  computeArgon2,
  computeKeccak256,
  computeFullHash,

  // Verification
  verifyPassword,
};
