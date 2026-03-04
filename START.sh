#!/bin/bash
# Simple setup script to start the system

echo "======================================================"
echo "DECENTRALIZED AUTH SYSTEM - STARTUP"
echo "======================================================"

cd "c:\Users\Ashwi\OneDrive\Documents\FINAL YEAR PROJECT\main project file\inshallah"

# Kill any existing node processes
echo "Cleaning up old processes..."
taskkill /F /IM node.exe 2>/dev/null || true
sleep 2

echo "✓ Ready to start"
echo ""
echo "STEP 1: Starting Hardhat Node..."
echo "Run this in Terminal 1:"
echo "  npx hardhat node"
echo ""
echo "STEP 2: Deploy Contract (wait 5 seconds for node to start)..."
echo "Run this in Terminal 2 (after node starts):"
echo "  npx hardhat run scripts/deploy.js --network localhost"
echo ""
echo "STEP 3: Start Backend Server..."
echo "Run this in Terminal 3 (after deployment):"
echo "  npm start"
echo ""
echo "STEP 4: Test API..."
echo "Run this in Terminal 4:"
echo "  curl http://localhost:3001/health"
echo ""
echo "======================================================"
