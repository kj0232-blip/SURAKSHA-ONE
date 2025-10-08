import hre from "hardhat";
import fs from 'fs';

async function main() {
    console.log("Deploying UserRegistry contract...");

    // Get the contract factory
    const UserRegistry = await hre.ethers.getContractFactory("UserRegistry");

    // Deploy the contract
    const userRegistry = await UserRegistry.deploy();

    // Wait for deployment to complete
    await userRegistry.waitForDeployment();

    const contractAddress = await userRegistry.getAddress();

    console.log("UserRegistry deployed to:", contractAddress);
    console.log("Contract deployed successfully!");

    // Save contract address to a file for frontend use
    const contractInfo = {
        address: contractAddress,
        network: hre.network.name,
        deployedAt: new Date().toISOString()
    };

    fs.writeFileSync(
        './src/contracts/contract-address.json',
        JSON.stringify(contractInfo, null, 2)
    );

    console.log("Contract address saved to src/contracts/contract-address.json");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("Deployment failed:", error);
        process.exit(1);
    });