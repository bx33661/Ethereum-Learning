import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { sepolia } from 'wagmi/chains';

export const config = getDefaultConfig({
  appName: 'Simple DEX',
  projectId: 'YOUR_PROJECT_ID', // Register at cloud.walletconnect.com
  chains: [sepolia],
});
