const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Deploying Storage contract...");

  // Get the contract factory
  const Storage = await hre.ethers.getContractFactory("Storage");
  
  // Deploy the contract
  const storage = await Storage.deploy();
  
  // Wait for deployment to finish
  await storage.waitForDeployment();
  
  const contractAddress = await storage.getAddress();
  console.log(`Storage contract deployed to: ${contractAddress}`);

  // Get initial values
  const initialNumber = await storage.getNumber();
  const initialMessage = await storage.getMessage();
  console.log(`Initial Number: ${initialNumber}`);
  console.log(`Initial Message: ${initialMessage}`);

  // Save contract address and ABI to frontend
  const contractData = {
    address: contractAddress,
    abi: JSON.parse(storage.interface.formatJson())
  };

  const frontendDir = path.join(__dirname, "..", "frontend");
  if (!fs.existsSync(frontendDir)) {
    fs.mkdirSync(frontendDir, { recursive: true });
  }

  fs.writeFileSync(
    path.join(frontendDir, "contractConfig.js"),
    `const CONTRACT_ADDRESS = "${contractAddress}";\n\nconst CONTRACT_ABI = ${JSON.stringify(contractData.abi, null, 2)};`
  );

  console.log("\nContract configuration saved to frontend/contractConfig.js");
  console.log("\nYou can now interact with the contract using the frontend!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
