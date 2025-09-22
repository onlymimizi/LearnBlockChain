// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

/**
 * @title FishingNFT
 * @dev 一个简单的 NFT 合约，包含积分系统
 */
contract FishingNFT is ERC721, ERC721Enumerable, Ownable {
    using Strings for uint256;

    // 当前 Token ID 计数器
    uint256 private _tokenIdCounter;
    
    // 积分系统：地址 => 积分余额
    mapping(address => uint256) public points;
    
    // 基础 URI 用于 metadata
    string private _baseTokenURI;
    
    // 事件
    event NFTMinted(address indexed to, uint256 indexed tokenId);
    event PointsAdded(address indexed to, uint256 amount);
    event PointsSpent(address indexed from, uint256 amount);

    constructor(
        string memory name,
        string memory symbol,
        string memory baseTokenURI
    ) ERC721(name, symbol) Ownable(msg.sender) {
        _baseTokenURI = baseTokenURI;
        _tokenIdCounter = 1; // 从 1 开始计数
    }

    /**
     * @dev 铸造新的 NFT
     * @param to 接收 NFT 的地址
     */
    function mintNFT(address to) external {
        require(to != address(0), "Cannot mint to zero address");
        
        uint256 tokenId = _tokenIdCounter;
        _tokenIdCounter++;
        
        _safeMint(to, tokenId);
        
        emit NFTMinted(to, tokenId);
    }

    /**
     * @dev 批量铸造 NFT
     * @param to 接收 NFT 的地址
     * @param amount 铸造数量
     */
    function batchMintNFT(address to, uint256 amount) external {
        require(to != address(0), "Cannot mint to zero address");
        require(amount > 0 && amount <= 10, "Amount must be between 1 and 10");
        
        for (uint256 i = 0; i < amount; i++) {
            uint256 tokenId = _tokenIdCounter;
            _tokenIdCounter++;
            _safeMint(to, tokenId);
            emit NFTMinted(to, tokenId);
        }
    }

    /**
     * @dev 添加积分
     * @param to 接收积分的地址
     * @param amount 积分数量
     */
    function addPoints(address to, uint256 amount) external {
        require(to != address(0), "Cannot add points to zero address");
        require(amount > 0, "Amount must be greater than 0");
        
        points[to] += amount;
        
        emit PointsAdded(to, amount);
    }

    /**
     * @dev 消费积分
     * @param from 消费积分的地址
     * @param amount 消费的积分数量
     */
    function spendPoints(address from, uint256 amount) external {
        require(from != address(0), "Cannot spend points from zero address");
        require(amount > 0, "Amount must be greater than 0");
        require(points[from] >= amount, "Insufficient points");
        
        points[from] -= amount;
        
        emit PointsSpent(from, amount);
    }

    /**
     * @dev 获取用户积分余额
     * @param user 用户地址
     * @return 积分余额
     */
    function getPoints(address user) external view returns (uint256) {
        return points[user];
    }

    /**
     * @dev 转移积分
     * @param from 发送方地址
     * @param to 接收方地址
     * @param amount 转移的积分数量
     */
    function transferPoints(address from, address to, uint256 amount) external {
        require(from != address(0), "Cannot transfer from zero address");
        require(to != address(0), "Cannot transfer to zero address");
        require(amount > 0, "Amount must be greater than 0");
        require(points[from] >= amount, "Insufficient points");
        require(msg.sender == from || msg.sender == owner(), "Not authorized");
        
        points[from] -= amount;
        points[to] += amount;
        
        emit PointsSpent(from, amount);
        emit PointsAdded(to, amount);
    }

    /**
     * @dev 设置基础 URI
     * @param baseTokenURI 新的基础 URI
     */
    function setBaseURI(string memory baseTokenURI) external onlyOwner {
        _baseTokenURI = baseTokenURI;
    }

    /**
     * @dev 获取 token URI
     * @param tokenId Token ID
     * @return Token URI
     */
    function tokenURI(uint256 tokenId) public view virtual override returns (string memory) {
        require(_ownerOf(tokenId) != address(0), "URI query for nonexistent token");

        string memory baseURI = _baseURI();
        return bytes(baseURI).length > 0 
            ? string(abi.encodePacked(baseURI, tokenId.toString(), ".json"))
            : "";
    }

    /**
     * @dev 获取基础 URI
     * @return 基础 URI
     */
    function _baseURI() internal view virtual override returns (string memory) {
        return _baseTokenURI;
    }

    /**
     * @dev 获取下一个 Token ID
     * @return 下一个 Token ID
     */
    function getNextTokenId() external view returns (uint256) {
        return _tokenIdCounter;
    }

    /**
     * @dev 获取总供应量
     * @return 总供应量
     */
    function getTotalSupply() external view returns (uint256) {
        return _tokenIdCounter - 1;
    }

    // 重写必要的函数以支持 ERC721Enumerable
    function _update(address to, uint256 tokenId, address auth)
        internal
        override(ERC721, ERC721Enumerable)
        returns (address)
    {
        return super._update(to, tokenId, auth);
    }

    function _increaseBalance(address account, uint128 value)
        internal
        override(ERC721, ERC721Enumerable)
    {
        super._increaseBalance(account, value);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721Enumerable)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}