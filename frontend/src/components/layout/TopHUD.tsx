import { User, Activity, Clock } from 'lucide-react';

const TopHUD = () => {
    return (
        <header className="fixed top-0 left-16 right-0 h-16 bg-midnight/90 border-b border-white/10 flex items-center justify-between px-6 z-40 backdrop-blur-sm">
            {/* Left: Rank & Avatar */}
            <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded bg-gray-700/50 border border-white/20 flex items-center justify-center overflow-hidden">
                    <User className="text-gray-400" />
                </div>
                <div className="flex flex-col">
                    <span className="text-[10px] text-chakra-blue font-bold tracking-wider opacity-80">RANK</span>
                    <span className="font-pixel text-lg leading-none tracking-tight text-white">GENIN</span>
                </div>
            </div>

            {/* Center: Resources */}
            <div className="flex items-center gap-12 flex-1 justify-center max-w-2xl px-8">
                {/* Chakra Bar */}
                <div className="flex flex-col w-full max-w-[200px] gap-1 group cursor-pointer">
                    <div className="flex justify-between text-[10px] tracking-wider">
                        <span className="text-chakra-blue font-bold group-hover:text-white transition-colors">CHAKRA</span>
                        <span className="text-gray-400">2450 / 3000</span>
                    </div>
                    <div className="h-1.5 bg-black/50 rounded-full overflow-hidden border border-white/5">
                        <div className="h-full bg-chakra-blue w-[80%] shadow-[0_0_10px_theme('colors.chakra.glow')] animate-pulse"></div>
                    </div>
                </div>
                {/* Ryo Bar */}
                <div className="flex flex-col w-full max-w-[200px] gap-1 group cursor-pointer">
                    <div className="flex justify-between text-[10px] tracking-wider">
                        <span className="text-healing-green font-bold group-hover:text-white transition-colors">RYO</span>
                        <span className="text-gray-400">¥ 45,000</span>
                    </div>
                    <div className="h-1.5 bg-black/50 rounded-full overflow-hidden border border-white/5">
                        <div className="h-full bg-healing-green w-[65%] shadow-[0_0_10px_theme('colors.healing.green')]"></div>
                    </div>
                </div>
            </div>

            {/* Right: System */}
            <div className="flex items-center gap-6 text-xs text-gray-400 font-mono">
                <div className="flex items-center gap-2">
                    <Activity size={14} className="text-fox-orange" />
                    <span>24ms</span>
                </div>
                <div className="flex items-center gap-2 border-l border-white/10 pl-6">
                    <Clock size={14} />
                    <span>21:30</span>
                </div>
            </div>
        </header>
    );
};

export default TopHUD;
