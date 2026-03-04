// SPDX-License-Identifier: MIT
pragma solidity 0.8.20;

/**
 * @title Authentication
 * @dev Decentralized authentication system using client-side cryptography
 * Users register with a password hash computed off-chain using Argon2 + Keccak256
 * The contract stores only the final hash and salt, never the password
 */

contract Authentication {
    ///////////////////////
    // STATE VARIABLES
    ///////////////////////

    /// @dev Stores the final hash (keccak256 of Argon2 result) for each username
    mapping(string => bytes32) private finalHashes;

    /// @dev Stores the salt used for Argon2 hashing for each username
    mapping(string => bytes32) private salts;

    /// @dev Tracks if a username has been registered
    mapping(string => bool) private isRegistered;

    /// @dev Tracks if an account is active (used for deactivation feature)
    mapping(string => bool) private isActive;

    ///////////////////////
    // EVENTS
    ///////////////////////

    /**
     * @dev Emitted when a user successfully registers
     * @param username The username that was registered
     * @param timestamp The block timestamp of registration
     */
    event UserRegistered(string indexed username, uint256 timestamp);

    /**
     * @dev Emitted when a user attempts to log in (whether successful or not)
     * @param username The username attempting login
     * @param success Whether the login verification passed
     * @param timestamp The block timestamp of the attempt
     */
    event LoginAttempt(string indexed username, bool success, uint256 timestamp);

    /**
     * @dev Emitted when an account is deactivated
     * @param username The username of the deactivated account
     * @param timestamp The block timestamp of deactivation
     */
    event AccountDeactivated(string indexed username, uint256 timestamp);

    ///////////////////////
    // CUSTOM ERRORS (Gas efficient)
    ///////////////////////

    error UsernameAlreadyRegistered();
    error UsernameNotRegistered();
    error AccountNotActive();
    error InvalidUsername();
    error InvalidHash();
    error InvalidSalt();

    ///////////////////////
    // MODIFIERS
    ///////////////////////

    /**
     * @dev Validates that username is not empty
     */
    modifier validUsername(string memory username) {
        bytes memory usernameBytes = bytes(username);
        if (usernameBytes.length == 0 || usernameBytes.length > 32) {
            revert InvalidUsername();
        }
        _;
    }

    /**
     * @dev Validates that hash and salt are not zero
     */
    modifier validHashAndSalt(bytes32 hash, bytes32 salt) {
        if (hash == bytes32(0)) {
            revert InvalidHash();
        }
        if (salt == bytes32(0)) {
            revert InvalidSalt();
        }
        _;
    }

    ///////////////////////
    // REGISTRATION
    ///////////////////////

    /**
     * @dev Registers a new user with their password hash and salt
     * This function should only be called once per username
     * The hash and salt must be computed client-side using Argon2 + Keccak256
     *
     * @param username The username to register (max 32 characters)
     * @param hash The final hash computed as keccak256(Argon2(password, salt))
     * @param salt The random salt used in Argon2 computation
     *
     * Emits a {UserRegistered} event
     */
    function register(
        string memory username,
        bytes32 hash,
        bytes32 salt
    ) external validUsername(username) validHashAndSalt(hash, salt) {
        // Prevent re-registration of the same username
        if (isRegistered[username]) {
            revert UsernameAlreadyRegistered();
        }

        // Store the final hash and salt
        finalHashes[username] = hash;
        salts[username] = salt;

        // Mark username as registered and active
        isRegistered[username] = true;
        isActive[username] = true;

        // Emit registration event
        emit UserRegistered(username, block.timestamp);
    }

    ///////////////////////
    // LOGIN / VERIFICATION
    ///////////////////////

    /**
     * @dev Retrieves the salt for a given username (free read operation)
     * This is used by the client to recompute the hash during login
     *
     * @param username The username to retrieve salt for
     * @return The salt bytes32 value
     */
    function getSalt(string memory username)
        external
        view
        validUsername(username)
        returns (bytes32)
    {
        if (!isRegistered[username]) {
            revert UsernameNotRegistered();
        }

        return salts[username];
    }

    /**
     * @dev Verifies if the provided hash matches the stored hash for a username
     * This is called after the client recomputes the hash using Argon2 + Keccak256
     * This function is a free read operation (no gas cost)
     *
     * @param username The username to verify
     * @param providedHash The hash computed by the client
     * @return true if the hash matches and account is active, false otherwise
     *
     * Emits a {LoginAttempt} event
     */
    function verify(string memory username, bytes32 providedHash)
        external
        validUsername(username)
        returns (bool)
    {
        // Check if username is registered
        if (!isRegistered[username]) {
            emit LoginAttempt(username, false, block.timestamp);
            return false;
        }

        // Check if account is active (not deactivated)
        if (!isActive[username]) {
            emit LoginAttempt(username, false, block.timestamp);
            return false;
        }

        // Compare the provided hash with the stored hash
        bool isCorrect = finalHashes[username] == providedHash;

        // Emit login attempt event
        emit LoginAttempt(username, isCorrect, block.timestamp);

        return isCorrect;
    }

    ///////////////////////
    // ACCOUNT MANAGEMENT
    ///////////////////////

    /**
     * @dev Deactivates a user account (equivalent to account deletion)
     * Since blockchain is immutable, we overwrite the hash and salt with zero values
     * This makes it impossible for any password to ever match again
     *
     * The user must provide the correct hash to prove they own the account
     * This prevents unauthorized account deactivation
     *
     * @param username The username to deactivate
     * @param currentHash The current password hash (for ownership verification)
     *
     * Emits an {AccountDeactivated} event
     */
    function deactivateAccount(string memory username, bytes32 currentHash)
        external
        validUsername(username)
    {
        // Check if username is registered
        if (!isRegistered[username]) {
            revert UsernameNotRegistered();
        }

        // Verify ownership by checking if provided hash matches
        if (finalHashes[username] != currentHash) {
            revert InvalidHash();
        }

        // Overwrite with zero values (blockchain-compatible "deletion")
        finalHashes[username] = bytes32(0);
        salts[username] = bytes32(0);

        // Mark account as inactive
        isActive[username] = false;

        // Emit deactivation event
        emit AccountDeactivated(username, block.timestamp);
    }

    ///////////////////////
    // QUERY FUNCTIONS
    ///////////////////////

    /**
     * @dev Check if a username is registered
     * @param username The username to check
     * @return true if username exists, false otherwise
     */
    function isUserRegistered(string memory username)
        external
        view
        validUsername(username)
        returns (bool)
    {
        return isRegistered[username];
    }

    /**
     * @dev Check if an account is currently active
     * @param username The username to check
     * @return true if account is active, false if deactivated
     */
    function isAccountActive(string memory username)
        external
        view
        validUsername(username)
        returns (bool)
    {
        return isActive[username];
    }
}
