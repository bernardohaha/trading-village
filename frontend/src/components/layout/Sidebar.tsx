import { Home, Scroll, Gamepad2, Settings } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const Sidebar = () => {
    const navItems = [
        { icon: Home, label: 'Village', path: '/' },
        { icon: Scroll, label: 'History', path: '/history' },
        { icon: Gamepad2, label: 'Trades', path: '/trades' },
        { icon: Settings, label: 'Settings', path: '/settings' },
    ];

    return (
        <aside className="fixed left-0 top-0 h-screen w-16 bg-midnight/90 border-r border-white/10 flex flex-col items-center py-6 gap-8 z-50 backdrop-blur-sm">
            <div className="w-10 h-10 bg-chakra-blue/20 rounded-full flex items-center justify-center border border-chakra-blue cursor-pointer hover:shadow-[0_0_15px_theme('colors.chakra.glow')] transition-all duration-300">
                <img src="/vite.svg" alt="Logo" className="w-6 h-6" />
            </div>

            <nav className="flex flex-col gap-6 w-full items-center">
                {navItems.map((item) => (
                    <NavLink
                        key={item.label}
                        to={item.path}
                        className={({ isActive }) =>
                            `group relative p-3 rounded-xl transition-all duration-300 hover:-translate-y-1 ${isActive
                                ? "bg-chakra-blue/20 text-chakra-blue shadow-[0_0_15px_theme('colors.chakra.glow')]"
                                : "text-gray-400 hover:text-chakra-blue hover:bg-white/5"
                            }`
                        }
                    >
                        <item.icon size={24} />

                        {/* Tooltip */}
                        <span className="absolute left-14 bg-midnight border border-chakra-blue/50 text-chakra-blue text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none font-pixel whitespace-nowrap z-50">
                            {item.label}
                        </span>
                    </NavLink>
                ))}
            </nav>
        </aside>
    );
};

export default Sidebar;
