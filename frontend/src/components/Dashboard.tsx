import React, { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useWeb3 } from '../contexts/Web3Context'

export default function Dashboard() {
  const { user, logout } = useAuth()
  const { 
    account, 
    connectWallet, 
    disconnectWallet, 
    mintNFT, 
    addPoints, 
    getPoints, 
    getNFTs, 
    loading 
  } = useWeb3()
  
  const [points, setPoints] = useState(0)
  const [nfts, setNfts] = useState<number[]>([])
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    if (account) {
      refreshData()
    }
  }, [account])

  const refreshData = async () => {
    if (!account) return
    
    setRefreshing(true)
    try {
      const [userPoints, userNFTs] = await Promise.all([
        getPoints(),
        getNFTs()
      ])
      setPoints(userPoints)
      setNfts(userNFTs)
    } catch (error) {
      console.error('刷新数据失败:', error)
    } finally {
      setRefreshing(false)
    }
  }

  const handleMintNFT = async () => {
    await mintNFT()
    await refreshData()
  }

  const handleAddPoints = async () => {
    await addPoints(100) // 每次添加 100 积分
    await refreshData()
  }

  return (
    <div>
      <div className="header">
        <h1>Dashboard</h1>
        <div>
          <span className="wallet-info">
            {account ? `钱包: ${account.slice(0, 6)}...${account.slice(-4)}` : '未连接钱包'}
          </span>
          <button onClick={logout} className="btn btn-secondary">
            退出登录
          </button>
        </div>
      </div>

      <div className="dashboard">
        {/* 用户信息卡片 */}
        <div className="dashboard-card">
          <h3>用户信息</h3>
          {user && (
            <div>
              <p><strong>用户名:</strong> {user.username}</p>
              <p><strong>邮箱:</strong> {user.email}</p>
              <p><strong>注册时间:</strong> {new Date(user.created_at).toLocaleDateString()}</p>
            </div>
          )}
        </div>

        {/* 钱包连接卡片 */}
        <div className="dashboard-card">
          <h3>钱包连接</h3>
          {account ? (
            <div>
              <p><strong>地址:</strong> {account}</p>
              <button onClick={disconnectWallet} className="btn btn-secondary">
                断开连接
              </button>
              <button 
                onClick={refreshData} 
                className="btn" 
                disabled={refreshing}
              >
                {refreshing ? '刷新中...' : '刷新数据'}
              </button>
            </div>
          ) : (
            <div>
              <p>请连接您的 MetaMask 钱包</p>
              <button 
                onClick={connectWallet} 
                className="btn" 
                disabled={loading}
              >
                {loading ? '连接中...' : '连接钱包'}
              </button>
            </div>
          )}
        </div>

        {/* 积分系统卡片 */}
        <div className="dashboard-card">
          <h3>积分系统</h3>
          <p><strong>当前积分:</strong> {points}</p>
          {account && (
            <button 
              onClick={handleAddPoints} 
              className="btn" 
              disabled={loading}
            >
              {loading ? '处理中...' : '获取积分 (+100)'}
            </button>
          )}
        </div>

        {/* NFT 收藏卡片 */}
        <div className="dashboard-card">
          <h3>我的 NFT</h3>
          <p><strong>拥有数量:</strong> {nfts.length}</p>
          
          {account && (
            <button 
              onClick={handleMintNFT} 
              className="btn" 
              disabled={loading}
            >
              {loading ? '铸造中...' : '铸造 NFT'}
            </button>
          )}
          
          {nfts.length > 0 && (
            <div className="nft-list">
              {nfts.map((tokenId) => (
                <div key={tokenId} className="nft-item">
                  <h4>FishingNFT #{tokenId}</h4>
                  <p>Token ID: {tokenId}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {!account && (
        <div className="card">
          <h3>开始使用</h3>
          <p>连接您的 MetaMask 钱包以开始使用区块链功能</p>
          <ol>
            <li>安装 MetaMask 浏览器扩展</li>
            <li>创建或导入钱包</li>
            <li>点击"连接钱包"按钮</li>
            <li>开始铸造 NFT 和获取积分</li>
          </ol>
        </div>
      )}
    </div>
  )
}