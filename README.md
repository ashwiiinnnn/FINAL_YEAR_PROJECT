# Decentralized Authentication System

A production-quality decentralized authentication system using blockchain smart contracts and advanced client-side cryptography. Users maintain full control of their identity with passwords verified by immutable code, not a company.

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Architecture](#architecture)
- [How It Works](#how-it-works)
- [Setup & Installation](#setup--installation)
- [Project Structure](#project-structure)
- [API Documentation](#api-documentation)
- [Security Considerations](#security-considerations)

## 📖 Project Overview

This system replaces traditional centralized authentication with a serverless, blockchain-based approach:

- **No Central Database**: User credentials are secured by blockchain
- **Client-Side Security**: Password hashing happens on your device
- **Full Control**: You own your credentials completely
- **Gas Efficient**: Registration requires minimal gas, login is free

## ✨ Features

### Registration
- Strong password policy enforced client-side
- Argon2 memory-hard hashing for brute-force resistance
- Keccak256 fast hash for blockchain compatibility
- One-time registration per username

### Login
- Two free read operations from the blockchain
- Client-side password verification
- No passwords transmitted to server
- Real-time authentication

### Account Management
- Account deactivation with password verification
- Immutable blockchain record of deactivation
- Permanent account disable (passwords never match again)

### Security
- Argon2id for password hashing (RFC 9106)
- Keccak256 for blockchain verification
- No password storage anywhere
- Client-side cryptography
- Event logging for all operations

## 🏗️ Architecture

```
project-root/
├── contracts/                  # Smart contract code
│   └── Authentication.sol      # Main authentication contract
│
├── backend/
│   ├── crypto-utils/          # Cryptographic utilities
│   │   ├── hashing.js         # Password validation and hashing
│   │   └── test.js            # Crypto module tests
│   ├── controllers/
│   │   └── authController.js  # Route handlers
│   ├── routes/
│   │   └── authRoutes.js      # API endpoints
│   └── server.js              # Express server
│
├── frontend/
│   └── src/
│       ├── components/        # React components
│       │   ├── Register.jsx
│       │   ├── Login.jsx
│       │   └── AccountDeactivation.jsx
│       ├── services/
│       │   └── authService.js # API client
│       ├── styles/
│       │   └── forms.css      # Form styles
│       ├── App.jsx            # Main component
│       └── App.css            # App styles
│
├── contracts/                 # Solidity contracts
├── hardhat.config.js         # Hardhat configuration
├── package.json              # Dependencies
└── .env.example              # Environment template
```

## 🔐 How It Works

### Step 1: Secure Registration

```
User Input: username, password
    ↓
[1] Password validation (8+ chars, uppercase, lowercase, digit, special)
    ↓
[2] Generate random 16-byte salt
    ↓
[3] Argon2id(password, salt) → slow_hash
    ↓
[4] Keccak256(slow_hash) → final_hash
    ↓
[5] Smart Contract: register(username, final_hash, salt)
    ↓
Result: Immutable on-chain record
```

**What's stored:**
- On-chain: `final_hash`, `salt`, account status
- Never stored: password, slow_hash

### Step 2: Secure Login

```
User Input: username, password
    ↓
[1] Read: Salt = getSalt(username) [FREE]
    ↓
[2] Local: Argon2id(password, salt) → slow_hash
    ↓
[3] Local: Keccak256(slow_hash) → computed_hash
    ↓
[4] Read: verify(username, computed_hash) [FREE]
    ↓
Result: true/false (no passwords transmitted)
```

**Why it's secure:**
- Password never leaves the client
- Server never sees plaintext password
- Verification is cryptographic equality check
- Both operations are free (no gas)

### Step 3: Account Deactivation

```
User Input: username, password
    ↓
[1] Verify password is correct (same process as login)
    ↓
[2] Smart Contract: deactivateAccount(username, current_hash)
    ↓
[3] Overwrite: hash = 0x0, salt = 0x0
    ↓
Result: Account permanently unusable
```

## 🚀 Setup & Installation

### Prerequisites

- Node.js >= 18.0
- npm or yarn
- Ethereum local network (Hardhat) or testnet access
- A Web3 wallet with test ETH

### 1. Clone and Install Dependencies

```bash
cd "path/to/inshallah"
npm install
cd backend/crypto-utils
npm install
```

### 2. Configure Environment

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```
PORT=3001
PROVIDER_URL=http://127.0.0.1:8545
CONTRACT_ADDRESS=0x...
PRIVATE_KEY=0x...
CORS_ORIGIN=http://localhost:3000
NODE_ENV=development
```

### 3. Deploy Smart Contract

```bash
# Compile the contract
npm run compile-contracts

# Deploy to local network
npm run deploy-contracts
```

This will output the `CONTRACT_ADDRESS` - add it to your `.env` file.

### 4. Start Backend Server

```bash
npm start
# Or with auto-reload:
npm run dev
```

Server runs on `http://localhost:3001`

### 5. Start Frontend (if using separate React app)

```bash
cd frontend
npm install
npm start
```

Frontend runs on `http://localhost:3000`

## 📡 API Documentation

### Base URL
```
http://localhost:3001/api
```

### Endpoints

#### 1. Health Check
```
GET /health
```

Response:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2026-02-23T10:30:00.000Z"
}
```

#### 2. Register User
```
POST /auth/register
Content-Type: application/json

{
  "username": "john_doe",
  "password": "SecurePass123!"
}
```

Response (201 Created):
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "username": "john_doe",
    "transactionHash": "0x...",
    "blockNumber": 12345
  }
}
```

Errors:
- `400`: Invalid input or password doesn't meet requirements
- `409`: Username already registered

#### 3. Login User
```
POST /auth/login
Content-Type: application/json

{
  "username": "john_doe",
  "password": "SecurePass123!"
}
```

Response (200 OK):
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "username": "john_doe",
    "authenticated": true
  }
}
```

Errors:
- `401`: Invalid credentials
- `400`: Missing fields

#### 4. Deactivate Account
```
POST /auth/deactivate
Content-Type: application/json

{
  "username": "john_doe",
  "password": "SecurePass123!"
}
```

Response (200 OK):
```json
{
  "success": true,
  "message": "Account deactivated successfully",
  "data": {
    "username": "john_doe",
    "transactionHash": "0x...",
    "blockNumber": 12346
  }
}
```

Errors:
- `401`: Invalid password
- `404`: Username not found

## 🔒 Password Requirements

All passwords must meet these requirements:

- Minimum 8 characters
- Maximum 128 characters
- At least one uppercase letter (A-Z)
- At least one lowercase letter (a-z)
- At least one digit (0-9)
- At least one special character (!@#$%^&*...)

Examples of valid passwords:
- `MyPassword123!`
- `SecureP@ss2024`
- `Blockchain#Auth99`

## 🧪 Testing

### Run Crypto Utilities Tests

```bash
cd backend/crypto-utils
npm install
node test.js
```

Expected output: All 14 tests pass

### Test Coverage

- Password validation (6 tests)
- Salt generation and conversion (3 tests)
- Argon2 hashing (4 tests)
- Keccak256 hashing (included)
- Full hash computation (4 tests)
- Password verification (3 tests)
- Hash consistency (2 tests)

## 🛡️ Security Considerations

### What's Secure

✅ **Passwords are memory-hard hashed** using Argon2id
- Resistant to GPU/ASIC attacks
- Requires significant computation to break

✅ **Everything sensitive happens client-side**
- No password transmission to server
- No password storage anywhere

✅ **Blockchain provides immutability**
- Records cannot be forged or changed
- Provides cryptographic proof of registration

✅ **Account deactivation is permanent**
- Hash and salt are overwritten with zero values
- No password will ever match again

### What's Not Covered

⚠️ **This is not social recovery** - Account cannot be recovered once deactivated

⚠️ **Frontend security** - Frontend must be served over HTTPS in production

⚠️ **Network security** - Use only HTTPS connections to backend

⚠️ **Private key management** - The server's private key must be secure

## 📝 Best Practices

1. **Use HTTPS in Production** - All API calls should use HTTPS
2. **Secure Private Keys** - Never commit `.env` files
3. **Rate Limiting** - Consider implementing rate limiting on registration
4. **CORS Configuration** - Restrict CORS to specific domains
5. **Audit Events** - Monitor contract events for suspicious activity
6. **Regular Updates** - Keep dependencies up to date

## 🤝 Contributing

This is an educational project for decentralized authentication. Feel free to extend it with:

- Additional authentication methods
- Improved UI/UX
- Extended testing
- Contract gas optimizations
- Admin dashboard

## 📄 License

ISC License

## 🔗 References

- [Argon2 RFC 9106](https://tools.ietf.org/html/rfc9106)
- [Keccak-256 Specification](https://keccak.team/keccak_specs_summary.html)
- [Solidity Best Practices](https://solidity.readthedocs.io/)
- [ethers.js Documentation](https://docs.ethers.org/)

---

**Built with** ❤️ for secure, decentralized authentication
