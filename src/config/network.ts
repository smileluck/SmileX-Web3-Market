/**
 * 网络配置
 * 用于配置Sui网络连接信息
 */

export const NETWORK_CONFIG = {
  // Sui网络配置
  SUI: {
    MAINNET: {
      url: 'https://fullnode.mainnet.sui.io',
      faucet: ''
    },
    TESTNET: {
      url: 'https://fullnode.testnet.sui.io',
      faucet: 'https://faucet.testnet.sui.io'
    },
    DEVNET: {
      url: 'https://fullnode.devnet.sui.io',
      faucet: 'https://faucet.devnet.sui.io'
    },
    LOCAL: {
      url: 'http://127.0.0.1:9000',
      faucet: 'http://127.0.0.1:9123'
    }
  },
  
  // 当前使用的网络
  CURRENT_NETWORK: import.meta.env?.VITE_SUI_NETWORK || 'TESTNET',
  
  // 合约地址配置
  CONTRACTS: {
    // 数据存证合约地址
    CERTIFICATE: import.meta.env?.VITE_CERTIFICATE_CONTRACT || '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
    
    // 激励机制合约地址
    INCENTIVE: import.meta.env?.VITE_INCENTIVE_CONTRACT || '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890',
    
    // 评分系统合约地址
    RATING: import.meta.env?.VITE_RATING_CONTRACT || '0xfedcba0987654321fedcba0987654321fedcba0987654321fedcba0987654321'
  }
};

/**
 * 获取当前网络配置
 * @returns 当前网络配置
 */
export const getCurrentNetworkConfig = () => {
  return NETWORK_CONFIG.SUI[NETWORK_CONFIG.CURRENT_NETWORK as keyof typeof NETWORK_CONFIG.SUI];
};

/**
 * 获取Sui客户端配置
 * @returns Sui客户端配置
 */
export const getSuiClientConfig = () => {
  const networkConfig = getCurrentNetworkConfig();
  return {
    url: networkConfig.url
  };
};