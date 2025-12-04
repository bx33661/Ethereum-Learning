export const translations = {
  en: {
    nav: {
      notConfigured: 'Contract not configured',
    },
    tabs: {
      swap: 'Swap',
      liquidity: 'Liquidity',
    },
    headers: {
      swap: 'Swap',
      addLiquidity: 'Add Liquidity',
    },
    settings: {
      slippage: 'Slippage Tolerance (Min Out)',
      deadline: 'Transaction Deadline',
      minutes: 'min',
    },
    status: {
      confirm: 'Confirm in your wallet...',
      processing: 'Transaction processing...',
      success: 'Transaction confirmed successfully!',
    },
    swap: {
      youPay: 'You pay',
      youReceive: 'You receive',
      approve: 'Approve',
      swap: 'Swap',
      networkFee: 'Network Fee',
      priceImpact: 'Price Impact',
    },
    liquidity: {
      pooled: 'Pooled',
      input: 'Input',
      approve: 'Approve',
      addLiquidity: 'Add Liquidity',
    },
    market: {
      totalLiquidity: 'Total Liquidity',
      poolContractDetails: 'Pool Contract Details',
      token: 'Token',
      rate: 'Rate',
      loading: 'Loading...',
    },
    footer: {
      designedBy: 'Designed & Built by',
      desc: 'Advanced Decentralized Exchange Interface',
    }
  },
  zh: {
    nav: {
      notConfigured: '合约未配置',
    },
    tabs: {
      swap: '兑换',
      liquidity: '流动性',
    },
    headers: {
      swap: '兑换',
      addLiquidity: '添加流动性',
    },
    settings: {
      slippage: '滑点容差 (最小输出)',
      deadline: '交易截止时间',
      minutes: '分钟',
    },
    status: {
      confirm: '请在钱包中确认...',
      processing: '交易处理中...',
      success: '交易确认成功！',
    },
    swap: {
      youPay: '支付',
      youReceive: '接收',
      approve: '授权',
      swap: '兑换',
      networkFee: '网络费用',
      priceImpact: '价格影响',
    },
    liquidity: {
      pooled: '池内',
      input: '输入',
      approve: '授权',
      addLiquidity: '添加流动性',
    },
    market: {
      totalLiquidity: '总流动性',
      poolContractDetails: '池合约详情',
      token: '代币',
      rate: '汇率',
      loading: '加载中...',
    },
    footer: {
      designedBy: '设计与构建',
      desc: '高级去中心化交易所界面',
    }
  }
};

export type Language = 'en' | 'zh';
