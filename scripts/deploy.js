/**
 * Deployment Script for Authentication Contract
 * Deploys the smart contract to the configured network
 */

const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("\n" + "=".repeat(70));
  console.log("  DEPLOYING AUTHENTICATION CONTRACT");
  console.log("=".repeat(70));

  try {
    // Get the contract factory
    const Authentication = await hre.ethers.getContractFactory("Authentication");
    console.log("✓ Contract factory loaded");

    // Deploy the contract
    console.log("\nDeploying contract...");
    const contract = await Authentication.deploy();

    // Wait for the deployment to finish
    await contract.waitForDeployment();
    const contractAddress = await contract.getAddress();

    console.log("✓ Contract deployed successfully!");
    console.log(`  Contract Address: ${contractAddress}`);

    // Get deployment details
    const deploymentTx = contract.deploymentTransaction();
    if (deploymentTx) {
      console.log(`  Transaction Hash: ${deploymentTx.hash}`);
      console.log(`  Block: ${deploymentTx.blockNumber}`);
    }

    // Get signer details
    const [signer] = await hre.ethers.getSigners();
    console.log(`  Deployed by: ${signer.address}`);

    // Get network info
    const network = await hre.ethers.provider.getNetwork();
    console.log(`  Network: ${network.name} (Chain ID: ${network.chainId})`);

    // Save deployment info to file
    const deploymentInfo = {
      contractAddress,
      deployer: signer.address,
      network: network.name,
      chainId: Number(network.chainId), // Convert BigInt to number for JSON serialization
      timestamp: new Date().toISOString(),
      deploymentTransaction: deploymentTx ? deploymentTx.hash : null,
    };

    const deploymentPath = path.join(
      __dirname,
      "../deployments.json"
    );

    // Read existing deployments or create new
    let deployments = {};
    if (fs.existsSync(deploymentPath)) {
      const existing = fs.readFileSync(deploymentPath, "utf8");
      deployments = JSON.parse(existing);
    }

    // Add new deployment
    deployments[network.name] = deploymentInfo;

    // Write deployment info
    fs.writeFileSync(deploymentPath, JSON.stringify(deployments, null, 2));
    console.log(`\n✓ Deployment info saved to deployments.json`);

    // Display next steps
    console.log("\n" + "=".repeat(70));
    console.log("  NEXT STEPS");
    console.log("=".repeat(70));
    console.log("\n1. Update your .env file with:");
    console.log(`   CONTRACT_ADDRESS=${contractAddress}`);
    console.log(`   PROVIDER_URL=<your-rpc-url>`);
    console.log(`   PRIVATE_KEY=<your-private-key>`);

    console.log("\n2. Start the backend server:");
    console.log("   npm start");

    console.log("\n3. Test the API:");
    console.log("   curl http://localhost:3001/health");

    console.log("\n" + "=".repeat(70));
    console.log("  CONTRACT ABI");
    console.log("=".repeat(70));
    console.log("\nAdd this to your .env for frontend if needed:");
    console.log(`   REACT_APP_CONTRACT_ADDRESS=${contractAddress}`);

    // Verify contract info
    console.log("\n" + "=".repeat(70));
    console.log("  CONTRACT VERIFICATION");
    console.log("=".repeat(70));
    console.log("\nContract Functions Available:");
    console.log("  - register(username, hash, salt)");
    console.log("  - getSalt(username)");
    console.log("  - verify(username, providedHash)");
    console.log("  - deactivateAccount(username, currentHash)");
    console.log("  - isUserRegistered(username)");
    console.log("  - isAccountActive(username)");

    console.log("\n✓ Deployment complete!\n");

    return contractAddress;
  } catch (error) {
    console.error("\n✗ Deployment failed:");
    console.error(error);
    process.exit(1);
  }
}

// Run the deployment
main()
  .then((address) => {
    process.exit(0);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
