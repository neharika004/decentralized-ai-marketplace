const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);

  // Deploy TestToken
  const Token = await hre.ethers.getContractFactory("TestToken");
  const token = await Token.deploy(hre.ethers.utils.parseUnits("1000000", 18));
  await token.deployed();
  console.log("TestToken deployed to:", token.address);

  // Deploy Marketplace with token address
  const Marketplace = await hre.ethers.getContractFactory("Marketplace");
  const marketplace = await Marketplace.deploy(token.address);
  await marketplace.deployed();
  console.log("Marketplace deployed to:", marketplace.address);

  // Register two demo models from deployer
  const registerTx1 = await marketplace.registerModel("Summarizer", hre.ethers.utils.parseUnits("1", 18), "http://localhost:8001/summarize");
  await registerTx1.wait();
  const registerTx2 = await marketplace.registerModel("Sentiment", hre.ethers.utils.parseUnits("1", 18), "http://localhost:8001/sentiment");
  await registerTx2.wait();

  console.log("Registered two demo models (Summarizer, Sentiment).");

  // Print tokens balance of deployer (for convenience)
  const balance = await token.balanceOf(deployer.address);
  console.log("Deployer token balance:", hre.ethers.utils.formatUnits(balance, 18));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
