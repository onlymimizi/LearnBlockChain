const { ethers } = require("hardhat");

async function main() {
  console.log("开始部署 FishingNFT 合约...");

  // 获取部署账户
  const [deployer] = await ethers.getSigners();
  console.log("部署账户:", deployer.address);

  // 获取账户余额
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("账户余额:", ethers.formatEther(balance), "ETH");

  // 部署合约
  const FishingNFT = await ethers.getContractFactory("FishingNFT");
  
  // 合约构造函数参数
  const name = "FishingNFT";
  const symbol = "FNT";
  const baseTokenURI = "https://api.example.com/metadata/"; // 可以后续更新

  console.log("正在部署合约...");
  const fishingNFT = await FishingNFT.deploy(name, symbol, baseTokenURI);
  
  // 等待部署完成
  await fishingNFT.waitForDeployment();
  
  const contractAddress = await fishingNFT.getAddress();
  console.log("FishingNFT 合约部署成功!");
  console.log("合约地址:", contractAddress);
  console.log("合约名称:", name);
  console.log("合约符号:", symbol);

  // 验证部署
  console.log("\n验证部署...");
  const deployedName = await fishingNFT.name();
  const deployedSymbol = await fishingNFT.symbol();
  const owner = await fishingNFT.owner();
  
  console.log("部署验证:");
  console.log("- 名称:", deployedName);
  console.log("- 符号:", deployedSymbol);
  console.log("- 所有者:", owner);

  // 测试基本功能
  console.log("\n测试基本功能...");
  
  // 测试铸造 NFT
  console.log("铸造测试 NFT...");
  const mintTx = await fishingNFT.mintNFT(deployer.address);
  await mintTx.wait();
  console.log("NFT 铸造成功, 交易哈希:", mintTx.hash);
  
  // 测试添加积分
  console.log("添加测试积分...");
  const addPointsTx = await fishingNFT.addPoints(deployer.address, 1000);
  await addPointsTx.wait();
  console.log("积分添加成功, 交易哈希:", addPointsTx.hash);
  
  // 查询结果
  const balance_nft = await fishingNFT.balanceOf(deployer.address);
  const points = await fishingNFT.getPoints(deployer.address);
  const totalSupply = await fishingNFT.getTotalSupply();
  
  console.log("\n当前状态:");
  console.log("- NFT 余额:", balance_nft.toString());
  console.log("- 积分余额:", points.toString());
  console.log("- 总供应量:", totalSupply.toString());

  // 保存部署信息
  const deploymentInfo = {
    contractAddress: contractAddress,
    contractName: name,
    contractSymbol: symbol,
    deployer: deployer.address,
    network: (await ethers.provider.getNetwork()).name,
    blockNumber: await ethers.provider.getBlockNumber(),
    timestamp: new Date().toISOString()
  };

  console.log("\n部署信息:");
  console.log(JSON.stringify(deploymentInfo, null, 2));

  console.log("\n前端配置:");
  console.log(`请将以下地址更新到前端配置中:`);
  console.log(`CONTRACT_ADDRESS = "${contractAddress}"`);
  
  console.log("\n部署完成! 🎉");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("部署失败:", error);
    process.exit(1);
  });