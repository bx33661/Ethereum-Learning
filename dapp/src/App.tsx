import { useState, useEffect } from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt, useBalance } from 'wagmi';
import { parseEther, formatEther, type Address } from 'viem';
import SimpleDexABI from './abis/SimpleDex.json';
import TokenABI from './abis/TokenA.json';
import { DEX_CONTRACT_ADDRESS, TOKEN_A_ADDRESS, TOKEN_B_ADDRESS } from './config';
import { ArrowDown, Settings, Info, Wallet, Droplets, ArrowRightLeft, Github, Globe, Languages } from 'lucide-react';
import { translations, type Language } from './i18n';

// Icons components
const Icons = {
  ArrowDown: () => <ArrowDown className="w-4 h-4" />,
  Settings: () => <Settings className="w-5 h-5" />,
  Info: () => <Info className="w-4 h-4" />,
  Wallet: () => <Wallet className="w-4 h-4" />,
  Liquidity: () => <Droplets className="w-5 h-5" />,
  Swap: () => <ArrowRightLeft className="w-5 h-5" />,
  Github: () => <Github className="w-4 h-4" />,
  Globe: () => <Globe className="w-4 h-4" />,
  Languages: () => <Languages className="w-4 h-4" />
};

function App() {
  const { address, isConnected } = useAccount();
  const [activeTab, setActiveTab] = useState<'swap' | 'liquidity'>('swap');
  const [lang, setLang] = useState<Language>('en');
  const [status, setStatus] = useState<{type: 'success' | 'error' | 'loading' | '', msg: string}>({type: '', msg: ''});
  const [showSettings, setShowSettings] = useState(false);

  const t = translations[lang];

  // Swap State
  const [swapDirection, setSwapDirection] = useState<'AtoB' | 'BtoA'>('AtoB');
  const [swapAmountIn, setSwapAmountIn] = useState('');
  const [swapMinOut, setSwapMinOut] = useState('');
  const [swapDeadline, setSwapDeadline] = useState('20');

  // Liquidity State
  const [liqAmountA, setLiqAmountA] = useState('');
  const [liqAmountB, setLiqAmountB] = useState('');

  // Contract Writes
  const { writeContract, data: hash, isPending, error: writeError } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({ hash });

  // Token Data
  const { data: balanceA } = useBalance({ address, token: TOKEN_A_ADDRESS as Address });
  const { data: balanceB } = useBalance({ address, token: TOKEN_B_ADDRESS as Address });

  // DEX Reserves & Tokens
  const { data: reserveA, refetch: refetchReserves } = useReadContract({
    address: DEX_CONTRACT_ADDRESS as Address,
    abi: SimpleDexABI,
    functionName: 'reserveA',
  });

  const { data: reserveB } = useReadContract({
    address: DEX_CONTRACT_ADDRESS as Address,
    abi: SimpleDexABI,
    functionName: 'reserveB',
  });

  const { data: tokenAAddress } = useReadContract({
    address: DEX_CONTRACT_ADDRESS as Address,
    abi: SimpleDexABI,
    functionName: 'tokenA',
  });

  const { data: tokenBAddress } = useReadContract({
    address: DEX_CONTRACT_ADDRESS as Address,
    abi: SimpleDexABI,
    functionName: 'tokenB',
  });

  const isConfigured = DEX_CONTRACT_ADDRESS !== "0x0000000000000000000000000000000000000000";

  // Quote
  const { data: amountOutData } = useReadContract({
    address: DEX_CONTRACT_ADDRESS as Address,
    abi: SimpleDexABI,
    functionName: 'getAmountOut',
    args: [
      swapAmountIn ? parseEther(swapAmountIn) : 0n,
      swapDirection === 'AtoB' ? reserveA : reserveB,
      swapDirection === 'AtoB' ? reserveB : reserveA,
    ],
    query: {
      enabled: !!swapAmountIn && !!reserveA && !!reserveB && Number(swapAmountIn) > 0,
    }
  });

  useEffect(() => {
    if (isPending) setStatus({type: 'loading', msg: t.status.confirm});
    if (isConfirming) setStatus({type: 'loading', msg: t.status.processing});
    if (isConfirmed) {
      setStatus({type: 'success', msg: t.status.success});
      refetchReserves();
      setSwapAmountIn('');
      setLiqAmountA('');
      setLiqAmountB('');
      setTimeout(() => setStatus({type: '', msg: ''}), 5000);
    }
    if (writeError) {
      setStatus({type: 'error', msg: writeError.message.split('\n')[0]}); // Show only first line of error
    }
  }, [isPending, isConfirming, isConfirmed, writeError, refetchReserves, t]);

  const handleSwap = async () => {
    if (!swapAmountIn) return;
    
    const amountIn = parseEther(swapAmountIn);
    const minOut = swapMinOut ? parseEther(swapMinOut) : 0n;
    const deadline = BigInt(Math.floor(Date.now() / 1000) + parseInt(swapDeadline) * 60);
    const functionName = swapDirection === 'AtoB' ? 'swapAforB' : 'swapBforA';

    try {
      writeContract({
        address: DEX_CONTRACT_ADDRESS as Address,
        abi: SimpleDexABI,
        functionName: functionName,
        args: [amountIn, minOut, deadline],
      });
    } catch (e: any) {
      setStatus({type: 'error', msg: e.message});
    }
  };

  const handleApprove = (token: string, amount: string) => {
    if (!amount) return;
    writeContract({
      address: token as Address,
      abi: TokenABI,
      functionName: 'approve',
      args: [DEX_CONTRACT_ADDRESS, parseEther(amount)],
    });
  };

  const handleAddLiquidity = () => {
    if (!liqAmountA || !liqAmountB) return;
    writeContract({
      address: DEX_CONTRACT_ADDRESS as Address,
      abi: SimpleDexABI,
      functionName: 'addLiquidity',
      args: [parseEther(liqAmountA), parseEther(liqAmountB)],
    });
  };

  return (
    <div className="min-h-screen font-sans text-gray-100 selection:bg-purple-500/30">
      {/* Navigation */}
      <nav className="w-full px-6 py-4 flex justify-between items-center max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <img src="/logo.jpg" alt="SimpleDEX Logo" className="w-10 h-10 rounded-full border-2 border-purple-500/20 object-cover" />
          <span className="text-2xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
            bDEX
          </span>
        </div>
        <div className="flex items-center gap-4">
            <button
              onClick={() => setLang(lang === 'en' ? 'zh' : 'en')}
              className="p-2 rounded-full bg-[#131a2a] border border-[#1e2536] text-gray-400 hover:text-white transition-colors flex items-center gap-1"
            >
              <Icons.Languages />
              <span className="text-xs font-medium uppercase">{lang}</span>
            </button>

            {!isConfigured && (
                <div className="hidden md:flex items-center gap-2 text-amber-400 text-sm bg-amber-900/20 px-3 py-1.5 rounded-full border border-amber-900/50">
                    <Info className="w-4 h-4" />
                    <span>{t.nav.notConfigured}</span>
                </div>
            )}
            <ConnectButton showBalance={false} chainStatus="icon" accountStatus="address" />
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex flex-col items-center justify-center mt-12 px-4 pb-20">
        
        {/* Tabs */}
        <div className="bg-[#131a2a] p-1 rounded-xl flex gap-1 mb-6 border border-[#1e2536]">
            <button 
                onClick={() => setActiveTab('swap')}
                className={`px-6 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                    activeTab === 'swap' 
                    ? 'bg-[#293249] text-white shadow-sm' 
                    : 'text-gray-400 hover:text-gray-200 hover:bg-[#1e2536]'
                }`}
            >
                <Icons.Swap /> {t.tabs.swap}
            </button>
            <button 
                onClick={() => setActiveTab('liquidity')}
                className={`px-6 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                    activeTab === 'liquidity' 
                    ? 'bg-[#293249] text-white shadow-sm' 
                    : 'text-gray-400 hover:text-gray-200 hover:bg-[#1e2536]'
                }`}
            >
                <Icons.Liquidity /> {t.tabs.liquidity}
            </button>
        </div>

        {/* Card */}
        <div className="glass-card w-full max-w-[480px] p-4 relative shadow-2xl shadow-purple-900/10">
            {/* Header */}
            <div className="flex justify-between items-center mb-4 px-2">
                <h2 className="text-lg font-semibold text-white">
                    {activeTab === 'swap' ? t.headers.swap : t.headers.addLiquidity}
                </h2>
                <button 
                    onClick={() => setShowSettings(!showSettings)}
                    className={`p-2 rounded-lg transition-colors ${showSettings ? 'bg-[#293249] text-white' : 'text-gray-400 hover:bg-[#293249] hover:text-white'}`}
                >
                    <Icons.Settings />
                </button>
            </div>

            {/* Settings Panel */}
            {showSettings && (
                <div className="mb-4 p-4 bg-[#0d111c] rounded-xl border border-[#1e2536] space-y-4 animate-in fade-in slide-in-from-top-2">
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-400">{t.settings.slippage}</span>
                        <div className="flex items-center gap-2">
                            <input 
                                type="number" 
                                value={swapMinOut}
                                onChange={(e) => setSwapMinOut(e.target.value)}
                                placeholder="0.0"
                                className="w-24 bg-[#131a2a] border border-[#293249] rounded-lg px-3 py-1.5 text-right text-sm focus:outline-none focus:border-blue-500 transition-colors"
                            />
                            <span className="text-sm text-gray-500">ETH</span>
                        </div>
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-400">{t.settings.deadline}</span>
                        <div className="flex items-center gap-2">
                            <input 
                                type="number" 
                                value={swapDeadline}
                                onChange={(e) => setSwapDeadline(e.target.value)}
                                className="w-16 bg-[#131a2a] border border-[#293249] rounded-lg px-3 py-1.5 text-right text-sm focus:outline-none focus:border-blue-500 transition-colors"
                            />
                            <span className="text-sm text-gray-500">{t.settings.minutes}</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Status Message */}
            {status.msg && (
                <div className={`mb-4 p-3 rounded-xl text-sm flex items-center gap-2 ${
                    status.type === 'error' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 
                    status.type === 'success' ? 'bg-green-500/10 text-green-400 border border-green-500/20' :
                    'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                }`}>
                    {status.type === 'loading' && <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />}
                    <span>{status.msg}</span>
                </div>
            )}

            {activeTab === 'swap' ? (
                <div className="space-y-1">
                    {/* Input A */}
                    <div className="input-container p-4">
                        <div className="flex justify-between mb-2">
                            <span className="text-gray-400 text-xs font-medium">{t.swap.youPay}</span>
                            <span className="text-gray-400 text-xs flex items-center gap-1">
                                <Icons.Wallet />
                                {swapDirection === 'AtoB' ? balanceA?.formatted.slice(0, 6) : balanceB?.formatted.slice(0, 6)}
                            </span>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                            <input
                                type="number"
                                value={swapAmountIn}
                                onChange={(e) => setSwapAmountIn(e.target.value)}
                                placeholder="0"
                                className="bg-transparent text-3xl text-white placeholder-gray-600 outline-none w-full font-medium"
                            />
                            <div className="flex items-center gap-2 bg-[#131a2a] px-3 py-1.5 rounded-full border border-[#293249] shadow-sm shrink-0">
                                <div className="w-5 h-5 rounded-full bg-indigo-500" />
                                <span className="font-semibold text-sm">
                                    {swapDirection === 'AtoB' ? 'TKA' : 'TKB'}
                                </span>
                            </div>
                        </div>
                        <div className="flex justify-between mt-2">
                            <span className="text-xs text-gray-500">
                                ≈ ${swapAmountIn ? (parseFloat(swapAmountIn) * 1850).toFixed(2) : '0.00'}
                            </span>
                        </div>
                    </div>

                    {/* Swap Switcher */}
                    <div className="relative h-2">
                        <div className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
                            <button 
                                onClick={() => setSwapDirection(swapDirection === 'AtoB' ? 'BtoA' : 'AtoB')}
                                className="bg-[#131a2a] p-2 rounded-xl border-[4px] border-[#0d111c] text-gray-400 hover:text-white hover:scale-110 transition-all duration-200"
                            >
                                <Icons.ArrowDown />
                            </button>
                        </div>
                    </div>

                    {/* Input B */}
                    <div className="input-container p-4">
                        <div className="flex justify-between mb-2">
                            <span className="text-gray-400 text-xs font-medium">{t.swap.youReceive}</span>
                            <span className="text-gray-400 text-xs flex items-center gap-1">
                                <Icons.Wallet />
                                {swapDirection === 'AtoB' ? balanceB?.formatted.slice(0, 6) : balanceA?.formatted.slice(0, 6)}
                            </span>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                            <input
                                type="number"
                                disabled
                                value={amountOutData ? formatEther(amountOutData as bigint) : ''}
                                placeholder="0"
                                className="bg-transparent text-3xl text-white placeholder-gray-600 outline-none w-full font-medium"
                            />
                            <div className="flex items-center gap-2 bg-[#131a2a] px-3 py-1.5 rounded-full border border-[#293249] shadow-sm shrink-0">
                                <div className="w-5 h-5 rounded-full bg-pink-500" />
                                <span className="font-semibold text-sm">
                                    {swapDirection === 'AtoB' ? 'TKB' : 'TKA'}
                                </span>
                            </div>
                        </div>
                        <div className="flex justify-between mt-2">
                            <span className="text-xs text-gray-500">
                                {amountOutData ? `1 ${swapDirection === 'AtoB' ? 'TKA' : 'TKB'} = ${(Number(formatEther(amountOutData as bigint))/Number(swapAmountIn || 1)).toFixed(4)} ${swapDirection === 'AtoB' ? 'TKB' : 'TKA'}` : '--'}
                            </span>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="pt-4 grid grid-cols-2 gap-3">
                         <button
                            onClick={() => handleApprove(swapDirection === 'AtoB' ? TOKEN_A_ADDRESS : TOKEN_B_ADDRESS, swapAmountIn)}
                            disabled={!isConnected || isPending || !swapAmountIn}
                            className="py-4 rounded-xl font-semibold text-white bg-[#293249] hover:bg-[#353f5a] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                        >
                            {t.swap.approve}
                        </button>
                        <button
                            onClick={handleSwap}
                            disabled={!isConnected || isPending || !swapAmountIn}
                            className="py-4 rounded-xl font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-purple-900/20 hover:shadow-purple-900/40 transition-all duration-200"
                        >
                            {t.swap.swap}
                        </button>
                    </div>

                     {/* Route Info */}
                     {amountOutData && (
                        <div className="pt-4">
                            <div className="bg-[#131a2a] rounded-xl p-3 border border-[#1e2536] text-xs space-y-2">
                                <div className="flex justify-between text-gray-400">
                                    <span>{t.swap.networkFee}</span>
                                    <span>~$0.50</span>
                                </div>
                                <div className="flex justify-between text-gray-400">
                                    <span>{t.swap.priceImpact}</span>
                                    <span className="text-green-400">~0.05%</span>
                                </div>
                            </div>
                        </div>
                     )}

                </div>
            ) : (
                <div className="space-y-4">
                     {/* Reserves Info */}
                     <div className="grid grid-cols-2 gap-4 mb-4">
                        <div className="bg-[#0d111c] p-3 rounded-xl border border-[#1e2536]">
                            <div className="text-xs text-gray-500 mb-1">{t.liquidity.pooled} TKA</div>
                            <div className="text-lg font-semibold">{reserveA ? formatEther(reserveA as bigint) : '0.00'}</div>
                        </div>
                        <div className="bg-[#0d111c] p-3 rounded-xl border border-[#1e2536]">
                            <div className="text-xs text-gray-500 mb-1">{t.liquidity.pooled} TKB</div>
                            <div className="text-lg font-semibold">{reserveB ? formatEther(reserveB as bigint) : '0.00'}</div>
                        </div>
                     </div>

                    <div className="input-container p-4">
                        <div className="flex justify-between mb-2">
                            <span className="text-gray-400 text-xs font-medium">{t.liquidity.input}</span>
                            <span className="text-gray-400 text-xs">Bal: {balanceA?.formatted.slice(0, 6)}</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <input
                                type="number"
                                value={liqAmountA}
                                onChange={(e) => setLiqAmountA(e.target.value)}
                                placeholder="0.0"
                                className="bg-transparent text-2xl text-white outline-none w-full"
                            />
                            <div className="flex items-center gap-2 bg-[#131a2a] px-3 py-1.5 rounded-full border border-[#293249]">
                                <div className="w-4 h-4 rounded-full bg-indigo-500" />
                                <span className="font-semibold text-sm">TKA</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-center">
                        <div className="bg-[#131a2a] p-1.5 rounded-lg text-gray-400">
                             <Icons.ArrowDown />
                        </div>
                    </div>

                    <div className="input-container p-4">
                        <div className="flex justify-between mb-2">
                            <span className="text-gray-400 text-xs font-medium">{t.liquidity.input}</span>
                            <span className="text-gray-400 text-xs">Bal: {balanceB?.formatted.slice(0, 6)}</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <input
                                type="number"
                                value={liqAmountB}
                                onChange={(e) => setLiqAmountB(e.target.value)}
                                placeholder="0.0"
                                className="bg-transparent text-2xl text-white outline-none w-full"
                            />
                            <div className="flex items-center gap-2 bg-[#131a2a] px-3 py-1.5 rounded-full border border-[#293249]">
                                <div className="w-4 h-4 rounded-full bg-pink-500" />
                                <span className="font-semibold text-sm">TKB</span>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2">
                         <button
                            onClick={() => handleApprove(TOKEN_A_ADDRESS, liqAmountA)}
                            disabled={!isConnected || isPending || !liqAmountA}
                            className="py-3 rounded-xl font-semibold text-sm text-white bg-[#293249] hover:bg-[#353f5a] disabled:opacity-50 transition-all"
                        >
                            {t.liquidity.approve} TKA
                        </button>
                        <button
                            onClick={() => handleApprove(TOKEN_B_ADDRESS, liqAmountB)}
                            disabled={!isConnected || isPending || !liqAmountB}
                            className="py-3 rounded-xl font-semibold text-sm text-white bg-[#293249] hover:bg-[#353f5a] disabled:opacity-50 transition-all"
                        >
                            {t.liquidity.approve} TKB
                        </button>
                    </div>

                    <button
                        onClick={handleAddLiquidity}
                        disabled={!isConnected || isPending || !liqAmountA || !liqAmountB}
                        className="w-full py-4 rounded-xl font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 shadow-lg shadow-purple-900/20 transition-all duration-200"
                    >
                        {t.liquidity.addLiquidity}
                    </button>
                </div>
            )}
        </div>
        
        {/* Market Info Enrichment */}
        <div className="mt-8 w-full max-w-[480px] space-y-4">
            {reserveA && reserveB && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="glass-card p-4 flex items-center justify-between">
                        <div>
                            <p className="text-xs text-gray-400">{t.market.totalLiquidity} (TKA)</p>
                            <p className="text-lg font-bold text-white">{Number(formatEther(reserveA)).toFixed(2)}</p>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                            <Icons.Liquidity />
                        </div>
                    </div>
                    <div className="glass-card p-4 flex items-center justify-between">
                        <div>
                            <p className="text-xs text-gray-400">{t.market.totalLiquidity} (TKB)</p>
                            <p className="text-lg font-bold text-white">{Number(formatEther(reserveB)).toFixed(2)}</p>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-pink-500/20 flex items-center justify-center text-pink-400">
                            <Icons.Liquidity />
                        </div>
                    </div>
                </div>
            )}

            {/* Contract Details */}
            <div className="glass-card p-4 space-y-3">
                <div className="flex items-center gap-2 mb-2">
                    <Icons.Info />
                    <h3 className="text-sm font-semibold text-white">{t.market.poolContractDetails}</h3>
                </div>
                <div className="space-y-2 text-xs">
                    <div className="flex justify-between items-center p-2 bg-[#0d111c] rounded-lg border border-[#1e2536]">
                        <span className="text-gray-400">{t.market.token} A</span>
                        <span className="font-mono text-indigo-300">
                            {tokenAAddress ? `${String(tokenAAddress).slice(0,6)}...${String(tokenAAddress).slice(-4)}` : t.market.loading}
                        </span>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-[#0d111c] rounded-lg border border-[#1e2536]">
                        <span className="text-gray-400">{t.market.token} B</span>
                        <span className="font-mono text-pink-300">
                            {tokenBAddress ? `${String(tokenBAddress).slice(0,6)}...${String(tokenBAddress).slice(-4)}` : t.market.loading}
                        </span>
                    </div>
                     <div className="flex justify-between items-center p-2 bg-[#0d111c] rounded-lg border border-[#1e2536]">
                        <span className="text-gray-400">{t.market.rate} (A/B)</span>
                        <span className="font-mono text-white">
                            {reserveA && reserveB && Number(reserveA) > 0 ? `1 TKA = ${(Number(reserveB)/Number(reserveA)).toFixed(4)} TKB` : '--'}
                        </span>
                    </div>
                </div>
            </div>
        </div>

        {/* Footer Info */}
        <footer className="mt-16 mb-8 text-center space-y-4">
             <div className="flex flex-col items-center gap-1">
                <p className="text-gray-400 text-sm">{t.footer.designedBy} <span className="text-white font-semibold">BX</span></p>
                <p className="text-xs text-gray-500">{t.footer.desc}</p>
             </div>
             
             <div className="flex items-center justify-center gap-6">
                 <a href="https://www.bx33661.com" target="_blank" rel="noopener noreferrer" 
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#131a2a] border border-[#1e2536] text-gray-400 hover:text-white hover:border-purple-500/50 transition-all duration-200 text-sm group">
                    <Icons.Globe />
                    <span className="group-hover:text-purple-200">www.bx33661.com</span>
                 </a>
                 <a href="https://github.com/bx33661" target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#131a2a] border border-[#1e2536] text-gray-400 hover:text-white hover:border-purple-500/50 transition-all duration-200 text-sm group">
                    <Icons.Github />
                    <span className="group-hover:text-purple-200">bx33661</span>
                 </a>
             </div>
        </footer>
      </main>
    </div>
  );
}

export default App;
