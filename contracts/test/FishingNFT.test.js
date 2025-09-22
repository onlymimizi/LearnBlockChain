const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("FishingNFT", function () {
  let FishingNFT;
  let fishingNFT;
  let owner;
  let addr1;
  let addr2;

  beforeEach(async function () {
    // 获取测试账户
    [owner, addr1, addr2] = await ethers.getSigners();

    // 部署合约
    FishingNFT = await ethers.getContractFactory("FishingNFT");
    fishingNFT = await FishingNFT.deploy(
      "FishingNFT",
      "FNT",
      "https://api.example.com/metadata/"
    );
    await fishingNFT.waitForDeployment();
  });

  describe("部署", function () {
    it("应该设置正确的名称和符号", async function () {
      expect(await fishingNFT.name()).to.equal("FishingNFT");
      expect(await fishingNFT.symbol()).to.equal("FNT");
    });

    it("应该设置正确的所有者", async function () {
      expect(await fishingNFT.owner()).to.equal(owner.address);
    });
  });

  describe("NFT 铸造", function () {
    it("应该能够铸造 NFT", async function () {
      await fishingNFT.mintNFT(addr1.address);
      expect(await fishingNFT.balanceOf(addr1.address)).to.equal(1);
      expect(await fishingNFT.ownerOf(1)).to.equal(addr1.address);
    });

    it("应该能够批量铸造 NFT", async function () {
      await fishingNFT.batchMintNFT(addr1.address, 3);
      expect(await fishingNFT.balanceOf(addr1.address)).to.equal(3);
    });

    it("不应该能够向零地址铸造", async function () {
      await expect(
        fishingNFT.mintNFT(ethers.ZeroAddress)
      ).to.be.revertedWith("Cannot mint to zero address");
    });
  });

  describe("积分系统", function () {
    it("应该能够添加积分", async function () {
      await fishingNFT.addPoints(addr1.address, 100);
      expect(await fishingNFT.getPoints(addr1.address)).to.equal(100);
    });

    it("应该能够消费积分", async function () {
      await fishingNFT.addPoints(addr1.address, 100);
      await fishingNFT.spendPoints(addr1.address, 50);
      expect(await fishingNFT.getPoints(addr1.address)).to.equal(50);
    });

    it("不应该能够消费超过余额的积分", async function () {
      await fishingNFT.addPoints(addr1.address, 50);
      await expect(
        fishingNFT.spendPoints(addr1.address, 100)
      ).to.be.revertedWith("Insufficient points");
    });

    it("应该能够转移积分", async function () {
      await fishingNFT.addPoints(addr1.address, 100);
      await fishingNFT.connect(addr1).transferPoints(addr1.address, addr2.address, 30);
      
      expect(await fishingNFT.getPoints(addr1.address)).to.equal(70);
      expect(await fishingNFT.getPoints(addr2.address)).to.equal(30);
    });
  });

  describe("Token URI", function () {
    it("应该返回正确的 token URI", async function () {
      await fishingNFT.mintNFT(addr1.address);
      const tokenURI = await fishingNFT.tokenURI(1);
      expect(tokenURI).to.equal("https://api.example.com/metadata/1.json");
    });

    it("不存在的 token 应该抛出错误", async function () {
      await expect(
        fishingNFT.tokenURI(999)
      ).to.be.revertedWith("URI query for nonexistent token");
    });
  });

  describe("事件", function () {
    it("铸造 NFT 应该触发事件", async function () {
      await expect(fishingNFT.mintNFT(addr1.address))
        .to.emit(fishingNFT, "NFTMinted")
        .withArgs(addr1.address, 1);
    });

    it("添加积分应该触发事件", async function () {
      await expect(fishingNFT.addPoints(addr1.address, 100))
        .to.emit(fishingNFT, "PointsAdded")
        .withArgs(addr1.address, 100);
    });
  });
});