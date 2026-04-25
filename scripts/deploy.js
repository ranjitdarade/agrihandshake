async function main() {
  const AgriEscrow = await ethers.getContractFactory("AgriEscrow");
  const contract = await AgriEscrow.deploy();
  
  await contract.waitForDeployment();
  console.log("🚜 AgriEscrow deployed to:", await contract.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
