import React, { createContext, useContext, useState, useEffect } from 'react'
import { ethers } from 'ethers'

// 合约 ABI（简化版）
const CONTRACT_ABI = [
  "function mintNFT(address to) external",
  "function addPoints(address to, uint256 amount) external",
  "function getPoints(address user) external view returns (uint256)",
  "function balanceOf(address owner) external view returns (uint256)",
  "function tokenOfOwnerByIndex(address owner, uint256 index) external view returns (uint256)",
  "function tokenURI(uint256 tokenId) external view returns (string memory)"
]

// 本地开发合约地址（部署后需要更新）
const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3"

interface Web3ContextType {
  account: string | null
  provider: ethers.BrowserProvider | null
  contract: ethers.Contract | null
  connectWallet: () => Promise<void>
  disconnectWallet: () => void
  mintNFT: () => Promise<void>
  addPoints: (amount: number) => Promise<void>
  getPoints: () => Promise<number>
  getNFTs: () => Promise<number[]>
  loading: boolean
}

const Web3Context = createContext<Web3ContextType | undefined>(undefined)

export function Web3Provider({ children }: { children: React.ReactNode }) {
  const [account, setAccount] = useState<string | null>(null)
  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null)
  const [contract, setContract] = useState<ethers.Contract | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    checkConnection()
  }, [])

  const checkConnection = async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const provider = new ethers.BrowserProvider(window.ethereum)
        const accounts = await provider.listAccounts()
        
        if (accounts.length > 0) {
          setAccount(accounts[0].address)
          setProvider(provider)
          
          const signer = await provider.getSigner()
          const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer)
          setContract(contract)
        }
      } catch (error) {
        console.error('检查连接失败:', error)
      }
    }
  }

  const connectWallet = async () => {
    if (typeof window.ethereum === 'undefined') {
      alert('请安装 MetaMask!')
      return
    }

    try {
      setLoading(true)
      const provider = new ethers.BrowserProvider(window.ethereum)
      await provider.send("eth_requestAccounts", [])
      
      const signer = await provider.getSigner()
      const address = await signer.getAddress()
      
      setAccount(address)
      setProvider(provider)
      
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer)
      setContract(contract)
    } catch (error) {
      console.error('连接钱包失败:', error)
      alert('连接钱包失败')
    } finally {
      setLoading(false)
    }
  }

  const disconnectWallet = () => {
    setAccount(null)
    setProvider(null)
    setContract(null)
  }

  const mintNFT = async () => {
    if (!contract || !account) {
      alert('请先连接钱包')
      return
    }

    try {
      setLoading(true)
      const tx = await contract.mintNFT(account)
      await tx.wait()
      alert('NFT 铸造成功!')
    } catch (error) {
      console.error('铸造 NFT 失败:', error)
      alert('铸造 NFT 失败')
    } finally {
      setLoading(false)
    }
  }

  const addPoints = async (amount: number) => {
    if (!contract || !account) {
      alert('请先连接钱包')
      return
    }

    try {
      setLoading(true)
      const tx = await contract.addPoints(account, amount)
      await tx.wait()
      alert(`成功添加 ${amount} 积分!`)
    } catch (error) {
      console.error('添加积分失败:', error)
      alert('添加积分失败')
    } finally {
      setLoading(false)
    }
  }

  const getPoints = async (): Promise<number> => {
    if (!contract || !account) return 0

    try {
      const points = await contract.getPoints(account)
      return Number(points)
    } catch (error) {
      console.error('获取积分失败:', error)
      return 0
    }
  }

  const getNFTs = async (): Promise<number[]> => {
    if (!contract || !account) return []

    try {
      const balance = await contract.balanceOf(account)
      const nfts: number[] = []
      
      for (let i = 0; i < Number(balance); i++) {
        const tokenId = await contract.tokenOfOwnerByIndex(account, i)
        nfts.push(Number(tokenId))
      }
      
      return nfts
    } catch (error) {
      console.error('获取 NFT 失败:', error)
      return []
    }
  }

  return (
    <Web3Context.Provider value={{
      account,
      provider,
      contract,
      connectWallet,
      disconnectWallet,
      mintNFT,
      addPoints,
      getPoints,
      getNFTs,
      loading
    }}>
      {children}
    </Web3Context.Provider>
  )
}

export function useWeb3() {
  const context = useContext(Web3Context)
  if (context === undefined) {
    throw new Error('useWeb3 must be used within a Web3Provider')
  }
  return context
}