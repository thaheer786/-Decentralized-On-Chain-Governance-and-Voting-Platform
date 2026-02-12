import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  console.log("Starting deployment...");

  // Get deployer account
  const [deployer] = await ethers.getSigners();
  console.log(`Deploying contracts with account: ${deployer.address}`);

  // Get account balance
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log(`Account balance: ${ethers.formatEther(balance)} ETH`);

  // Deploy Governance Token
  console.log("\nDeploying GovernanceToken...");
  const GovernanceToken = await ethers.getContractFactory("GovernanceToken");
  const governanceToken = await GovernanceToken.deploy();
  await governanceToken.waitForDeployment();
  const tokenAddress = await governanceToken.getAddress();
  console.log(`GovernanceToken deployed to: ${tokenAddress}`);

  // Mint initial tokens
  console.log("\nMinting initial tokens...");
  const initialSupply = ethers.parseEther("1000000");
  const tx1 = await governanceToken.mint(deployer.address, initialSupply);
  await tx1.wait();
  console.log(`Minted ${ethers.formatEther(initialSupply)} GOV tokens to deployer`);

  // Self-delegate
  console.log("\nDelegating voting power...");
  const tx2 = await governanceToken.delegate(deployer.address);
  await tx2.wait();
  console.log(`Voting power delegated to deployer`);

  // Deploy Governor
  console.log("\nDeploying MyGovernor...");
  const MyGovernor = await ethers.getContractFactory("MyGovernor");
  const governor = await MyGovernor.deploy(tokenAddress);
  await governor.waitForDeployment();
  const governorAddress = await governor.getAddress();
  console.log(`MyGovernor deployed to: ${governorAddress}`);

  // Save addresses to .env
  console.log("\nSaving addresses to .env...");
  const envContent = `NEXT_PUBLIC_RPC_URL=http://localhost:8545
NEXT_PUBLIC_GOVERNANCE_TOKEN_ADDRESS=${tokenAddress}
NEXT_PUBLIC_GOVERNOR_ADDRESS=${governorAddress}
`;

  const envPath = path.join(__dirname, "..", ".env.local");
  fs.writeFileSync(envPath, envContent);
  console.log(`.env.local updated with contract addresses`);

  // Also save to artifacts directory for frontend
  const deploymentsDir = path.join(__dirname, "..", "frontend", "deployments");
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir, { recursive: true });
  }

  const deploymentData = {
    governanceToken: {
      address: tokenAddress,
      abi: GovernanceToken.interface.formatJson(),
    },
    governor: {
      address: governorAddress,
      abi: MyGovernor.interface.formatJson(),
    },
  };

  fs.writeFileSync(
    path.join(deploymentsDir, "addresses.json"),
    JSON.stringify(deploymentData, null, 2)
  );
  console.log("Deployment data saved to frontend/deployments/addresses.json");

  console.log("\n===== Deployment Summary =====");
  console.log(`GovernanceToken: ${tokenAddress}`);
  console.log(`MyGovernor: ${governorAddress}`);
  console.log(`\nYou can now update your frontend .env with these addresses.`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
