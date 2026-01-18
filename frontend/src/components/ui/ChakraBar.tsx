interface ChakraBarProps {
    value: number;
    max: number;
    colorClass?: string; // e.g. "bg-chakra-blue"
    glowClass?: string;  // e.g. "shadow-[0_0_10px_theme('colors.chakra.glow')]"
    label?: string;
    showValue?: boolean;
}

const ChakraBar = ({
    value,
    max,
    colorClass = "bg-chakra-blue",
    glowClass = "shadow-[0_0_10px_theme('colors.chakra.glow')]",
    label,
    showValue = true
}: ChakraBarProps) => {
    const percentage = Math.min((value / max) * 100, 100);

    return (
        <div className="flex flex-col gap-1 w-full">
            {(label || showValue) && (
                <div className="flex justify-between text-[10px] tracking-wider font-bold">
                    {label && <span className="text-white/80">{label}</span>}
                    {showValue && <span className="text-white/50">{value} / {max}</span>}
                </div>
            )}
            <div className="h-1.5 bg-black/50 rounded-full overflow-hidden border border-white/5">
                <div
                    className={`h-full ${colorClass} ${glowClass} transition-all duration-500`}
                    style={{ width: `${percentage}%` }}
                />
            </div>
        </div>
    );
};

export default ChakraBar;
