/**
 * Backend Server
 * Express.js server for decentralized authentication system
 * Integrates with Ethereum smart contract for user management
 */

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { ethers } = require("ethers");
const path = require("path");

// Import routes
const authRoutes = require("./routes/authRoutes");

// Import contract ABI from artifacts
const Authentication = require("../artifacts/contracts/Authentication.sol/Authentication.json");

///////////////////////
// CONFIGURATION
///////////////////////

const app = express();
const PORT = process.env.PORT || 3001;

// Blockchain configuration
const PROVIDER_URL = process.env.PROVIDER_URL || "http://127.0.0.1:8545";
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;
const PRIVATE_KEY = process.env.PRIVATE_KEY;

// Contract ABI from compiled artifact
const CONTRACT_ABI = Authentication.abi;

///////////////////////
// MIDDLEWARE SETUP
///////////////////////

// Enable CORS for frontend requests
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:3000",
    credentials: true,
  })
);

// Parse JSON request bodies
app.use(express.json());

// Parse URL-encoded request bodies
app.use(express.urlencoded({ extended: true }));

///////////////////////
// CONTRACT INITIALIZATION
///////////////////////

let contract = null;

async function initializeContract() {
  try {
    if (!CONTRACT_ADDRESS) {
      throw new Error(
        "CONTRACT_ADDRESS not set in environment variables (.env file)"
      );
    }

    if (!PRIVATE_KEY) {
      throw new Error("PRIVATE_KEY not set in environment variables (.env file)");
    }

    // Create provider (read-only connection)
    const provider = new ethers.JsonRpcProvider(PROVIDER_URL);

    // Create signer (for write operations)
    const signer = new ethers.Wallet(PRIVATE_KEY, provider);

    // Create contract instance with signer (enables write operations)
    contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

    console.log("✓ Smart contract connected successfully");
    console.log(`  Contract Address: ${CONTRACT_ADDRESS}`);
    console.log(`  Provider: ${PROVIDER_URL}`);

    return true;
  } catch (error) {
    console.error("✗ Failed to initialize contract:", error.message);
    return false;
  }
}

///////////////////////
// MIDDLEWARE: Inject Contract
///////////////////////

app.use((req, res, next) => {
  if (!contract) {
    return res.status(503).json({
      success: false,
      error: "Smart contract not initialized",
    });
  }
  req.contract = contract;
  next();
});

///////////////////////
// ROUTES
///////////////////////

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running",
    timestamp: new Date().toISOString(),
  });
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Root endpoint
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Decentralized Authentication API",
    version: "1.0.0",
    endpoints: {
      health: "GET /health",
      register: "POST /api/auth/register",
      login: "POST /api/auth/login",
      deactivate: "POST /api/auth/deactivate",
    },
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "Endpoint not found",
    path: req.path,
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Server error:", err);

  res.status(err.status || 500).json({
    success: false,
    error: err.message || "Internal server error",
  });
});

///////////////////////
// SERVER STARTUP
///////////////////////

async function startServer() {
  // Initialize contract first
  const contractReady = await initializeContract();

  if (!contractReady) {
    console.error("Cannot start server without contract initialization");
    process.exit(1);
  }

  // Start Express server
  app.listen(PORT, () => {
    console.log("\n" + "=".repeat(60));
    console.log("  Decentralized Authentication Server");
    console.log("=".repeat(60));
    console.log(`✓ Server running on http://localhost:${PORT}`);
    console.log(`✓ CORS enabled for: ${process.env.CORS_ORIGIN || "http://localhost:3000"}`);
    console.log("\nAvailable endpoints:");
    console.log("  GET  /health");
    console.log("  GET  /");
    console.log("  POST /api/auth/register");
    console.log("  POST /api/auth/login");
    console.log("  POST /api/auth/deactivate");
    console.log("=".repeat(60) + "\n");
  });
}

// Handle graceful shutdown
process.on("SIGTERM", () => {
  console.log("SIGTERM signal received: closing HTTP server");
  process.exit(0);
});

process.on("SIGINT", () => {
  console.log("SIGINT signal received: closing HTTP server");
  process.exit(0);
});

///////////////////////
// START
///////////////////////

startServer().catch((error) => {
  console.error("Failed to start server:", error.message);
  process.exit(1);
});

module.exports = app;
