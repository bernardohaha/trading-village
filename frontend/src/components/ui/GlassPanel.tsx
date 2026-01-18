import { ReactNode } from 'react';

interface GlassPanelProps {
    children: ReactNode;
    className?: string;
}

const GlassPanel = ({ children, className = '' }: GlassPanelProps) => {
    return (
        <div className={`bg-midnight/70 backdrop-blur-md border border-white/10 rounded-xl shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] ${className}`}>
            {children}
        </div>
    );
};

export default GlassPanel;
