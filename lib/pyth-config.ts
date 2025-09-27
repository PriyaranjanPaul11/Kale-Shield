// Pyth Network Price Feed Configuration
export const PRICE_FEEDS = {
  // Crypto Assets
  'BTC/USD': '0xf9c0172ba10dfa4d19088d94f5bf61d3b54d5bd7483a322a982e1373ee8ea31b',
  'ETH/USD': '0xff61491a931112ddf1bd8147cd1b641375f79f5825126d665480874634fd0ace',
  'SOL/USD': '0xef0d8b6fda2ceba41da15d4095d1da392a0d2f8ed0c6c7bc0f4cfac8c280b56d',
  
  // Forex
  'EUR/USD': '0xa995d00bb36a63cef7fd2c287dc105fc8f3d93779f062f09551b0af3e81ec30b',
  'GBP/USD': '0x321ba4d608fa75f82c9a6df397d650d760c7ba0321a4ffa6bece87b03c3c15c5',
  
  // Commodities
  'XAU/USD': '0x765d2ba906dbc32ca17cc11f5310a89e9ee1f6420508c63861f2f8ba4ee34bb2', // Gold
  'XAG/USD': '0xf2fb02c32b055c805e7238d628e5e9dadef274376114eb1f012337cabe93871e'  // Silver
};

// Network Configuration
export const NETWORK_CONFIG = {
  mainnet: {
    pythUrl: 'https://xc-mainnet.pyth.network',
    rpcUrl: 'https://public-node.rsk.co',
    chainId: 30
  },
  testnet: {
    pythUrl: 'https://xc-testnet.pyth.network',
    rpcUrl: 'https://public-node.testnet.rsk.co',
    chainId: 31
  }
};

// Polling Interval for Price Updates (in milliseconds)
export const PRICE_UPDATE_INTERVAL = 10000; // 10 seconds

// Confidence Interval Threshold (in percentage)
export const MAX_CONFIDENCE_INTERVAL = 1; // 1% threshold for price confidence

// Price Staleness Threshold (in seconds)
export const PRICE_STALENESS_THRESHOLD = 60; // 1 minute