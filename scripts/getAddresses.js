import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read the deployed addresses from the deployments directory
export function getDeployedAddresses() {
  const addressesPath = path.join(__dirname, "../frontend/deployments/addresses.json");
  
  try {
    if (fs.existsSync(addressesPath)) {
      const data = JSON.parse(fs.readFileSync(addressesPath, "utf-8"));
      return {
        governanceTokenAddress: data.governanceToken?.address,
        governorAddress: data.governor?.address,
      };
    }
  } catch (error) {
    console.warn("Could not read deployed addresses:", error);
  }
  
  return {
    governanceTokenAddress: process.env.NEXT_PUBLIC_GOVERNANCE_TOKEN_ADDRESS || "",
    governorAddress: process.env.NEXT_PUBLIC_GOVERNOR_ADDRESS || "",
  };
}

export default getDeployedAddresses;
