import { ethers } from "hardhat";
import * as dotenv from "dotenv";

dotenv.config();

async function main() {
  // Get the contract factory
  const InsuranceContract = await ethers.getContractFactory("InsuranceContract");

  // Deploy the contract
  console.log("Deploying InsuranceContract...");
  const contract = await InsuranceContract.deploy();
  await contract.deployed(); 

  console.log("InsuranceContract deployed to:", contract.address);

  // Initialize the contract with Pyth Network settings
  console.log("Initializing contract...");
  const tx = await contract.initialize(
    process.env.NETWORK === "mainnet" 
      ? process.env.PYTH_MAINNET_ENDPOINT 
      : process.env.PYTH_TESTNET_ENDPOINT
  );
  await tx.wait();

  console.log("Contract initialization complete");
  console.log("Contract address:", contract.address);
  console.log("Network:", process.env.NETWORK);
  console.log("Pyth endpoint:", process.env.NETWORK === "mainnet" ? process.env.PYTH_MAINNET_ENDPOINT : process.env.PYTH_TESTNET_ENDPOINT);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });