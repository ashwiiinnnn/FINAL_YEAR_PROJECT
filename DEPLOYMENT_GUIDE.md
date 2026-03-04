# Smart Contract Deployment Guide

## 🚀 Deployment Options

You have 3 options to deploy your Authentication contract:

### Option 1: Local Hardhat Network (Recommended for Testing)
- Fast, instant transactions
- No real ETH needed
- Perfect for development

### Option 2: Sepolia Testnet (Recommended for Learning)
- Real blockchain experience
- Free testnet ETH available
- Can verify on Etherscan

### Option 3: Ethereum Mainnet (Production)
- Real ETH required
- Permanent record
- Not recommended for testing

---

## 📋 Prerequisites

1. **Node.js installed** (≥18.0)
2. **Project set up** with dependencies installed
3. **Hardhat configured** (already done)
4. **Smart contract compiled** (we'll do this)

---

## Option 1: Deploy to Local Hardhat Network ⚡

### Step 1: Compile the Contract

```bash
npm run compile-contracts
```

Expected output:
```
Compiling smart contracts...
Successfully compiled 1 Solidity file
```

### Step 2: Start Local Blockchain (Terminal 1)

```bash
npx hardhat node
```

You should see:
```
Started HTTP and WebSocket JSON-RPC server at http://127.0.0.1:8545/

Accounts (10 first of 20):
Account #0: 0x1234... (10000 ETH)
Account #1: 0x5678... (10000 ETH)
...
```

**Keep this terminal running!** This is your local blockchain.

### Step 3: Deploy Contract (Terminal 2)

```bash
npm run deploy-contracts
```

Expected output:
```
======================================================================
  DEPLOYING AUTHENTICATION CONTRACT
======================================================================
✓ Contract factory loaded

Deploying contract...
✓ Contract deployed successfully!
  Contract Address: 0x5fbdb2315678afccb333f8a9fcff536c9d3...
  Transaction Hash: 0x1234567890abcdef...
  Block: 1
  Deployed by: 0x1234567890abcdef1234567890abcdef12345678
  Network: hardhat (Chain ID: 31337)

✓ Deployment info saved to deployments.json

======================================================================
  NEXT STEPS
======================================================================

1. Update your .env file with:
   CONTRACT_ADDRESS=0x5fbdb2315678afccb333f8a9fcff536c9d3...
   PROVIDER_URL=http://127.0.0.1:8545
   PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb476c6b8d6c1f02960247590bccf
```

### Step 4: Update .env File

1. Create `.env` file (copy from `.env.example`):
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and update:
   ```
   PROVIDER_URL=http://127.0.0.1:8545
   CONTRACT_ADDRESS=0x5fbdb2315678afccb333f8a9fcff536c9d3...  # From deployment output
   PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb476c6b8d6c1f02960247590bccf  # First account from hardhat node
   ```

### Step 5: Start Backend Server (Terminal 3)

```bash
npm start
```

Expected output:
```
✓ Smart contract connected successfully
  Contract Address: 0x5fbdb2315678afccb333f8a9fcff536c9d3...
  Provider: http://127.0.0.1:8545

✓ Server running on http://localhost:3001
```

### Step 6: Test the API

```bash
curl http://localhost:3001/health
```

Response:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2026-02-23T10:30:00.000Z"
}
```

✅ **Local deployment complete!**

---

## Option 2: Deploy to Sepolia Testnet 🌐

### Step 1: Get Sepolia ETH

1. Go to [Sepolia Faucet](https://www.alchemy.com/faucets/ethereum-sepolia)
2. Enter your wallet address
3. Claim test ETH (you'll need 0.1+ ETH)

### Step 2: Set Up Infura Account

1. Sign up at [Infura](https://www.infura.io/)
2. Create a new project
3. Copy your Sepolia RPC URL: `https://sepolia.infura.io/v3/YOUR_PROJECT_KEY`

### Step 3: Compile Contract

```bash
npm run compile-contracts
```

### Step 4: Update .env

```
PRIVATE_KEY=0xyour_private_key_here
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_PROJECT_KEY
```

### Step 5: Deploy to Sepolia

```bash
npx hardhat run scripts/deploy.js --network sepolia
```

Expected output:
```
======================================================================
  DEPLOYING AUTHENTICATION CONTRACT
======================================================================
✓ Contract factory loaded

Deploying contract...
✓ Contract deployed successfully!
  Contract Address: 0x1234567890abcdef1234567890abcdef12345678
  Transaction Hash: 0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890
  Deployed by: 0x...
  Network: sepolia (Chain ID: 11155111)

✓ Deployment info saved to deployments.json
```

### Step 6: Update .env for Backend

```
PROVIDER_URL=https://sepolia.infura.io/v3/YOUR_PROJECT_KEY
CONTRACT_ADDRESS=0x1234567890abcdef1234567890abcdef12345678
PRIVATE_KEY=0xyour_private_key_here
```

### Step 7: Start Server

```bash
npm start
```

### Step 8: Verify on Etherscan (Optional)

1. Go to [Sepolia Etherscan](https://sepolia.etherscan.io/)
2. Paste your contract address
3. You'll see your deployment transaction and contract details

✅ **Sepolia deployment complete!**

---

## Troubleshooting

### Error: "Cannot find module 'dotenv'"

```bash
npm install dotenv
```

### Error: "No accounts found"

Make sure `PRIVATE_KEY` is set correctly in `.env`

```bash
# Should start with 0x and be 66 characters long (0x + 64 hex chars)
PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb476c6b8d6c1f02960247590bccf
```

### Error: "Provider error"

Check your `PROVIDER_URL`:
- For local: `http://127.0.0.1:8545` (must have `hardhat node` running)
- For Sepolia: `https://sepolia.infura.io/v3/YOUR_KEY`

### Error: "Insufficient funds"

On Sepolia: Get more test ETH from faucet
On local: Use default account (has 10000 ETH)

---

## 📊 Deployment Files

After deployment, you'll have:

```
deployments.json          # Contains addresses for all deployments
contracts/Authentication.sol
artifacts/               # Compiled contract details
```

---

## ✅ Verification Checklist

- [ ] Contract compiles without errors
- [ ] Hardhat running (if using local)
- [ ] .env file created and updated
- [ ] Deployment script runs successfully
- [ ] CONTRACT_ADDRESS appears in console output
- [ ] deployments.json file created
- [ ] Backend server starts without errors
- [ ] Health check endpoint responds

---

## 🎯 Next Steps After Deployment

1. **Test Registration:**
   ```bash
   curl -X POST http://localhost:3001/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{"username":"testuser","password":"TestPass123!"}'
   ```

2. **Test Login:**
   ```bash
   curl -X POST http://localhost:3001/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"username":"testuser","password":"TestPass123!"}'
   ```

3. **Start Frontend:**
   ```bash
   cd frontend
   npm install
   npm start
   ```

---

## 📚 Additional Resources

- [Hardhat Docs](https://hardhat.org/)
- [Infura Docs](https://docs.infura.io/)
- [Etherscan Docs](https://docs.etherscan.io/)
- [ethers.js Docs](https://docs.ethers.org/)

---

## 🔒 Security Reminders

1. **Never commit .env to git** - Add to .gitignore
2. **Keep PRIVATE_KEY secret** - Don't share with anyone
3. **Use testnet for testing** - Don't use mainnet private keys on testnet
4. **Back up your recovery phrase** - If using a wallet

---

**You're ready to deploy!** Choose your option above and follow the steps. 🚀
