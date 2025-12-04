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

  const t = translations[lang] as any;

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
  const { data: balanceA } = useBalance({ address, token: TOKEN_A_ADDRESS as Address }) as any;
  const { data: balanceB } = useBalance({ address, token: TOKEN_B_ADDRESS as Address }) as any;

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

  const isConfigured = true;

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
  }) as any;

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
      <main className="flex-grow container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start max-w-6xl mx-auto">
            
            {/* Left Column: Interaction Area */}
            <div className="lg:col-span-7 flex flex-col items-center lg:items-stretch space-y-6">
                {/* Tabs */}
                <div className="bg-[#131a2a] p-1 rounded-xl flex gap-1 border border-[#1e2536] self-center lg:self-start">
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

                {/* Main Card */}
                <div className="glass-card w-full p-6 relative shadow-2xl shadow-purple-900/10 min-h-[500px]">
                    {/* Header */}
                    <div className="flex justify-between items-center mb-6 px-2">
                        <h2 className="text-xl font-bold text-white">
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
                        <div className="mb-6 p-4 bg-[#0d111c] rounded-xl border border-[#1e2536] space-y-4 animate-in fade-in slide-in-from-top-2">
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
                        <div className={`mb-6 p-4 rounded-xl text-sm flex items-center gap-3 ${
                            status.type === 'error' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 
                            status.type === 'success' ? 'bg-green-500/10 text-green-400 border border-green-500/20' :
                            'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                        }`}>
                            {status.type === 'loading' && <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />}
                            <span>{status.msg}</span>
                        </div>
                    )}

                    {activeTab === 'swap' ? (
                        <div className="space-y-2">
                            {/* Input A */}
                            <div className="input-container p-5">
                                <div className="flex justify-between mb-3">
                                    <span className="text-gray-400 text-sm font-medium">{t.swap.youPay}</span>
                                    <span className="text-gray-400 text-xs flex items-center gap-1 bg-[#131a2a] px-2 py-1 rounded-lg border border-[#293249]">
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
                                        className="bg-transparent text-4xl text-white placeholder-gray-600 outline-none w-full font-bold"
                                    />
                                    <div className="flex items-center gap-2 bg-[#131a2a] px-4 py-2 rounded-xl border border-[#293249] shadow-sm shrink-0 hover:border-indigo-500/50 transition-colors cursor-default">
                                        <div className="w-6 h-6 rounded-full bg-indigo-500 shadow-lg shadow-indigo-500/20" />
                                        <span className="font-bold text-lg">
                                            {swapDirection === 'AtoB' ? 'TKA' : 'TKB'}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex justify-between mt-3">
                                    <span className="text-xs text-gray-500 font-medium">
                                        ≈ ${swapAmountIn ? (parseFloat(swapAmountIn) * 1850).toFixed(2) : '0.00'}
                                    </span>
                                </div>
                            </div>

                            {/* Swap Switcher */}
                            <div className="relative h-4 z-10">
                                <div className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2">
                                    <button 
                                        onClick={() => setSwapDirection(swapDirection === 'AtoB' ? 'BtoA' : 'AtoB')}
                                        className="bg-[#131a2a] p-2.5 rounded-xl border-[4px] border-[#0d111c] text-gray-400 hover:text-white hover:scale-110 hover:bg-indigo-600 hover:border-[#0d111c] transition-all duration-200 shadow-lg"
                                    >
                                        <Icons.ArrowDown />
                                    </button>
                                </div>
                            </div>

                            <div className="input-container p-5">
                                <div className="flex justify-between mb-3">
                                    <span className="text-gray-400 text-sm font-medium">{t.swap.youReceive}</span>
                                    <span className="text-gray-400 text-xs flex items-center gap-1 bg-[#131a2a] px-2 py-1 rounded-lg border border-[#293249]">
                                        <Icons.Wallet />
                                        {swapDirection === 'AtoB' ? balanceB?.formatted.slice(0, 6) : balanceA?.formatted.slice(0, 6)}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-4">
                                    <input
                                        type="number"
                                        disabled
                                        value={!!amountOutData ? formatEther(amountOutData as bigint) : ''}
                                        placeholder="0"
                                        className="bg-transparent text-4xl text-white placeholder-gray-600 outline-none w-full font-bold"
                                    />
                                    <div className="flex items-center gap-2 bg-[#131a2a] px-4 py-2 rounded-xl border border-[#293249] shadow-sm shrink-0 hover:border-pink-500/50 transition-colors cursor-default">
                                        <div className="w-6 h-6 rounded-full bg-pink-500 shadow-lg shadow-pink-500/20" />
                                        <span className="font-bold text-lg">
                                            {swapDirection === 'AtoB' ? 'TKB' : 'TKA'}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex justify-between mt-3">
                                    <span className="text-xs text-gray-500 font-medium">
                                        {!!amountOutData ? `1 ${swapDirection === 'AtoB' ? 'TKA' : 'TKB'} = ${(Number(formatEther(amountOutData as bigint))/Number(swapAmountIn || 1)).toFixed(4)} ${swapDirection === 'AtoB' ? 'TKB' : 'TKA'}` : '--'}
                                    </span>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="pt-6 grid grid-cols-2 gap-4">
                                <button
                                    onClick={() => handleApprove(swapDirection === 'AtoB' ? TOKEN_A_ADDRESS : TOKEN_B_ADDRESS, swapAmountIn)}
                                    disabled={!isConnected || isPending || !swapAmountIn}
                                    className="py-4 rounded-xl font-bold text-white bg-[#293249] hover:bg-[#353f5a] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 border border-[#353f5a]"
                                >
                                    {t.swap.approve}
                                </button>
                                <button
                                    onClick={handleSwap}
                                    disabled={!isConnected || isPending || !swapAmountIn}
                                    className="py-4 rounded-xl font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-purple-900/20 hover:shadow-purple-900/40 transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0"
                                >
                                    {t.swap.swap}
                                </button>
                            </div>

                            {/* Route Info */}
                            {amountOutData && (
                                <div className="pt-4">
                                    <div className="bg-[#131a2a] rounded-xl p-4 border border-[#1e2536] text-xs space-y-2">
                                        <div className="flex justify-between text-gray-400">
                                            <span>{t.swap.networkFee}</span>
                                            <span className="font-mono">~$0.50</span>
                                        </div>
                                        <div className="flex justify-between text-gray-400">
                                            <span>{t.swap.priceImpact}</span>
                                            <span className="text-green-400 font-mono">~0.05%</span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {/* Reserves Info */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-[#0d111c] p-4 rounded-xl border border-[#1e2536] relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                                        <div className="w-12 h-12 bg-indigo-500 rounded-full blur-xl"></div>
                                    </div>
                                    <div className="text-xs text-gray-500 mb-1 font-medium uppercase tracking-wider">{t.liquidity.pooled} TKA</div>
                                    <div className="text-xl font-bold text-white font-mono">{reserveA ? formatEther(reserveA as bigint) : '0.00'}</div>
                                </div>
                                <div className="bg-[#0d111c] p-4 rounded-xl border border-[#1e2536] relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                                        <div className="w-12 h-12 bg-pink-500 rounded-full blur-xl"></div>
                                    </div>
                                    <div className="text-xs text-gray-500 mb-1 font-medium uppercase tracking-wider">{t.liquidity.pooled} TKB</div>
                                    <div className="text-xl font-bold text-white font-mono">{reserveB ? formatEther(reserveB as bigint) : '0.00'}</div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="input-container p-5">
                                    <div className="flex justify-between mb-3">
                                        <span className="text-gray-400 text-sm font-medium">{t.liquidity.input}</span>
                                        <span className="text-gray-400 text-xs">Bal: {balanceA?.formatted.slice(0, 6)}</span>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <input
                                            type="number"
                                            value={liqAmountA}
                                            onChange={(e) => setLiqAmountA(e.target.value)}
                                            placeholder="0.0"
                                            className="bg-transparent text-3xl text-white outline-none w-full font-bold"
                                        />
                                        <div className="flex items-center gap-2 bg-[#131a2a] px-3 py-1.5 rounded-full border border-[#293249]">
                                            <div className="w-4 h-4 rounded-full bg-indigo-500" />
                                            <span className="font-semibold text-sm">TKA</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex justify-center -my-3 relative z-10">
                                    <div className="bg-[#131a2a] p-1.5 rounded-lg text-gray-400 border border-[#1e2536]">
                                        <Icons.ArrowDown />
                                    </div>
                                </div>

                                <div className="input-container p-5">
                                    <div className="flex justify-between mb-3">
                                        <span className="text-gray-400 text-sm font-medium">{t.liquidity.input}</span>
                                        <span className="text-gray-400 text-xs">Bal: {balanceB?.formatted.slice(0, 6)}</span>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <input
                                            type="number"
                                            value={liqAmountB}
                                            onChange={(e) => setLiqAmountB(e.target.value)}
                                            placeholder="0.0"
                                            className="bg-transparent text-3xl text-white outline-none w-full font-bold"
                                        />
                                        <div className="flex items-center gap-2 bg-[#131a2a] px-3 py-1.5 rounded-full border border-[#293249]">
                                            <div className="w-4 h-4 rounded-full bg-pink-500" />
                                            <span className="font-semibold text-sm">TKB</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 pt-2">
                                <button
                                    onClick={() => handleApprove(TOKEN_A_ADDRESS, liqAmountA)}
                                    disabled={!isConnected || isPending || !liqAmountA}
                                    className="py-3 rounded-xl font-bold text-sm text-white bg-[#293249] hover:bg-[#353f5a] disabled:opacity-50 transition-all border border-[#353f5a]"
                                >
                                    {t.liquidity.approve} TKA
                                </button>
                                <button
                                    onClick={() => handleApprove(TOKEN_B_ADDRESS, liqAmountB)}
                                    disabled={!isConnected || isPending || !liqAmountB}
                                    className="py-3 rounded-xl font-bold text-sm text-white bg-[#293249] hover:bg-[#353f5a] disabled:opacity-50 transition-all border border-[#353f5a]"
                                >
                                    {t.liquidity.approve} TKB
                                </button>
                            </div>

                            <button
                                onClick={handleAddLiquidity}
                                disabled={!isConnected || isPending || !liqAmountA || !liqAmountB}
                                className="w-full py-4 rounded-xl font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 shadow-lg shadow-purple-900/20 transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0"
                            >
                                {t.liquidity.addLiquidity}
                            </button>
                        </div>
                    )}
                </div>
            </div>
            
            {/* Right Column: Market Info & Details */}
            <div className="lg:col-span-5 space-y-6 lg:mt-14">
                {!!reserveA && !!reserveB && (
                    <div className="space-y-4">
                         <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider px-1">{t.market.totalLiquidity}</h3>
                         <div className="grid grid-cols-1 gap-4">
                            <div className="glass-card p-6 flex items-center justify-between relative overflow-hidden group">
                                <div className="absolute -right-6 -top-6 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl group-hover:bg-indigo-500/20 transition-colors"></div>
                                <div>
                                    <p className="text-sm text-gray-400 font-medium mb-1">Token A Pool</p>
                                    <p className="text-2xl font-bold text-white font-mono">{Number(formatEther(reserveA as bigint)).toFixed(2)}</p>
                                </div>
                                <div className="w-12 h-12 rounded-2xl bg-[#131a2a] border border-[#293249] flex items-center justify-center text-indigo-400 shadow-lg">
                                    <Icons.Liquidity />
                                </div>
                            </div>
                            <div className="glass-card p-6 flex items-center justify-between relative overflow-hidden group">
                                <div className="absolute -right-6 -top-6 w-24 h-24 bg-pink-500/10 rounded-full blur-2xl group-hover:bg-pink-500/20 transition-colors"></div>
                                <div>
                                    <p className="text-sm text-gray-400 font-medium mb-1">Token B Pool</p>
                                    <p className="text-2xl font-bold text-white font-mono">{Number(formatEther(reserveB as bigint)).toFixed(2)}</p>
                                </div>
                                <div className="w-12 h-12 rounded-2xl bg-[#131a2a] border border-[#293249] flex items-center justify-center text-pink-400 shadow-lg">
                                    <Icons.Liquidity />
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Contract Details */}
                <div className="glass-card p-6 space-y-4">
                    <div className="flex items-center gap-3 mb-2 border-b border-[#1e2536] pb-4">
                        <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400">
                             <Icons.Info />
                        </div>
                        <h3 className="text-base font-bold text-white">{t.market.poolContractDetails}</h3>
                    </div>
                    <div className="space-y-3 text-xs">
                        <div className="flex justify-between items-center p-3 bg-[#0d111c] rounded-xl border border-[#1e2536] hover:border-indigo-500/30 transition-colors">
                            <span className="text-gray-400 font-medium">{t.market.token} A</span>
                            <span className="font-mono text-indigo-300 bg-indigo-900/20 px-2 py-1 rounded">
                                {tokenAAddress ? `${String(tokenAAddress).slice(0,6)}...${String(tokenAAddress).slice(-4)}` : t.market.loading}
                            </span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-[#0d111c] rounded-xl border border-[#1e2536] hover:border-pink-500/30 transition-colors">
                            <span className="text-gray-400 font-medium">{t.market.token} B</span>
                            <span className="font-mono text-pink-300 bg-pink-900/20 px-2 py-1 rounded">
                                {tokenBAddress ? `${String(tokenBAddress).slice(0,6)}...${String(tokenBAddress).slice(-4)}` : t.market.loading}
                            </span>
                        </div>
                         <div className="flex justify-between items-center p-3 bg-[#0d111c] rounded-xl border border-[#1e2536]">
                            <span className="text-gray-400 font-medium">{t.market.rate} (A/B)</span>
                            <span className="font-mono text-white">
                                {reserveA && reserveB && Number(reserveA) > 0 ? `1 TKA = ${(Number(reserveB)/Number(reserveA)).toFixed(4)} TKB` : '--'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* Footer Info */}
        <footer className="mt-20 mb-8 text-center space-y-6">
             <div className="flex flex-col items-center gap-1">
                <p className="text-gray-400 text-sm">{t.footer.designedBy} <span className="text-white font-semibold">BX</span></p>
                <p className="text-xs text-gray-500">{t.footer.desc}</p>
             </div>
             
             <div className="flex items-center justify-center gap-6">
                 <a href="https://www.bx33661.com" target="_blank" rel="noopener noreferrer" 
                    className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#131a2a] border border-[#1e2536] text-gray-400 hover:text-white hover:border-purple-500/50 transition-all duration-200 text-sm group shadow-sm hover:shadow-purple-900/20">
                    <Icons.Globe />
                    <span className="group-hover:text-purple-200">www.bx33661.com</span>
                 </a>
                 <a href="https://github.com/bx33661" target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#131a2a] border border-[#1e2536] text-gray-400 hover:text-white hover:border-purple-500/50 transition-all duration-200 text-sm group shadow-sm hover:shadow-purple-900/20">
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
