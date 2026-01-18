import { ReactNode } from 'react';
import Sidebar from './Sidebar';
import TopHUD from './TopHUD';

interface AppLayoutProps {
    children: ReactNode;
}

const AppLayout = ({ children }: AppLayoutProps) => {
    return (
        <div className="min-h-screen bg-village bg-cover bg-center bg-fixed text-white font-sans overflow-hidden flex">
            {/* Dark Overlay for readability and atmosphere */}
            <div className="fixed inset-0 bg-midnight/80 pointer-events-none z-0 backdrop-blur-[2px]"></div>

            {/* Scan line effect (optional retro touch) */}
            <div className="fixed inset-0 bg-[linear-gradient(rgba(18,16,20,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-10 bg-[length:100%_4px,3px_100%] pointer-events-none opacity-20"></div>

            <Sidebar />
            <TopHUD />

            <main className="flex-1 flex flex-col pt-16 pl-16 relative z-10 h-screen overflow-hidden">
                <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-chakra-blue/20 hover:scrollbar-thumb-chakra-blue/40 scrollbar-track-transparent">
                    <div className="max-w-7xl mx-auto w-full pb-10">
                        {children}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default AppLayout;
