# bDEX - DApp

![bDEX Logo](public/logo.jpg)

**bDEX** 是一个现代化的去中心化交易所（DEX）前端界面，基于 React 和 Wagmi 构建。它提供了流畅的代币兑换（Swap）和流动性管理（Liquidity）体验，采用极简主义的玻璃拟态（Glassmorphism）设计风格，并支持中英双语切换。

---

## ✨ 功能特性 (Features)

*   **💎 现代化 UI 设计**: 采用 Glassmorphism 玻璃拟态风格，配合深色模式和精美的渐变效果，提供优质的视觉体验。
*   **🔄 代币兑换 (Swap)**:
    *   支持 Token A 与 Token B 之间的快速兑换。
    *   实时价格预估与汇率计算。
    *   高级设置：可自定义滑点容差（Slippage）和交易截止时间（Deadline）。
    *   实时显示网络费用和价格影响。
*   **💧 流动性管理 (Liquidity)**:
    *   查看当前池内流动性储备。
    *   添加流动性（Add Liquidity）功能，自动计算所需代币比例。
*   **📊 实时市场数据**:
    *   展示代币合约地址、当前汇率。
    *   动态显示总流动性统计。
*   **🌍 国际化支持 (i18n)**:
    *   内置中英文（English / 中文）一键切换。
    *   全界面文本动态翻译。
*   **🛡️ 交互反馈**:
    *   完整的交易状态提示（确认中、处理中、成功、失败）。
    *   钱包连接状态管理（RainbowKit 集成）。

## 🛠️ 技术栈 (Tech Stack)

*   **前端框架**: [React](https://react.dev/) + [Vite](https://vitejs.dev/)
*   **语言**: [TypeScript](https://www.typescriptlang.org/)
*   **样式**: [Tailwind CSS](https://tailwindcss.com/) (Custom Themes & Animations)
*   **Web3 集成**:
    *   [Wagmi](https://wagmi.sh/) (React Hooks for Ethereum)
    *   [RainbowKit](https://www.rainbowkit.com/) (Wallet Connection UI)
    *   [Viem](https://viem.sh/) (Low-level Interface)
*   **图标**: [Lucide React](https://lucide.dev/)

## 🚀 快速开始 (Getting Started)

### 1. 环境准备
确保你的本地环境已安装：
*   [Node.js](https://nodejs.org/) (v18+)
*   npm 或 yarn

### 2. 安装依赖
```bash
npm install
```

### 3. 启动开发服务器
```bash
npm run dev
```
项目将在 `http://localhost:5173` 启动。

### 4. 构建生产版本
```bash
npm run build
```

## ⚙️ 配置 (Configuration)

在 `src/config.ts` 文件中配置你的智能合约地址：

```typescript
// DEX 合约地址
export const DEX_CONTRACT_ADDRESS = "0x..."; 

// 代币合约地址
export const TOKEN_A_ADDRESS = "0x...";
export const TOKEN_B_ADDRESS = "0x...";
```

## 📄 智能合约 (Smart Contract)

本项目专为 `SimpleDex` 合约设计，需配合以下 ABI 使用：
*   `src/abis/SimpleDex.json`: DEX 主合约 ABI
*   `src/abis/TokenA.json`: ERC20 代币 ABI

## 👤 作者 (Author)

*   **Author**: BX
*   **Website**: [www.bx33661.com](https://www.bx33661.com)
*   **GitHub**: [bx33661](https://github.com/bx33661)

---

*Designed & Built by BX | 2025*
