import React from "react";
import { cn } from "../../lib/utils";
import { motion } from "motion/react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
    animate?: boolean;
    glow?: boolean;
}

export function Card({
    children,
    className,
    animate = true,
    glow = false,
    onMouseMove,
    ...props
}: CardProps) {
    const Component = animate ? motion.div : "div";

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
        onMouseMove?.(e);
    };

    return (
        <Component
            initial={animate ? { opacity: 0, y: 16 } : undefined}
            animate={animate ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            onMouseMove={handleMouseMove}
            className={cn(
                glow ? "glass-glow" : "glass-premium",
                "spotlight-surface rounded-3xl p-5 md:p-7",
                className,
            )}
            {...(props as any)}
        >
            <div className="spotlight-layer" aria-hidden="true" />
            {children}
        </Component>
    );
}

/* ── Stat Card ─────────────────────────────────────────────────── */

export function StatCard({
    label,
    value,
    subValue,
    icon: Icon,
    color,
    trend,
}: {
    label: string;
    value?: string | number;
    subValue?: string;
    icon?: React.ElementType;
    color?: string;
    trend?: "up" | "down" | "neutral";
}) {
    /** Map a `text-*` color class to the equivalent `bg-*` + `shadow-*`. */
    const resolveColor = () => {
        if (!color)
            return {
                bg: "bg-brand-primary/10",
                text: "text-brand-primary",
                fill: "bg-[#4f8ef7]",
            };
        const textCls =
            color.split(" ").find((c) => c.startsWith("text-")) ?? "";
        return {
            bg: textCls.replace("text-", "bg-") + "/10",
            text: textCls,
            fill: textCls.replace("text-", "bg-"),
        };
    };

    const { bg, text, fill } = resolveColor();

    const trendStyles: Record<string, string> = {
        up: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
        down: "text-rose-400 bg-rose-500/10 border-rose-500/20",
        neutral: "text-muted-app bg-white/5 border-white/10",
    };

    const valueLength = value?.toString().length ?? 0;

    return (
        <Card
            className="group hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between h-full
                    p-4 md:p-6 min-h-27.5 md:min-h-37.5"
        >
            <div className="relative z-10 w-full">
                {/* Header row */}
                <div className="flex items-start justify-between mb-2.5 md:mb-3.5">
                    <span className="text-[8.5px] md:text-[10px] font-bold uppercase tracking-[0.16em] text-muted-app wrap-break-word whitespace-normal pr-2">
                        {label}
                    </span>
                    {Icon && (
                        <div
                            className={cn(
                                "p-1.5 md:p-2 rounded-xl border border-white/10 transition-all duration-300",
                                "group-hover:scale-105 group-hover:border-white/20",
                                "shrink-0",
                                bg,
                                text,
                            )}
                        >
                            <Icon size={13} className="md:w-4 md:h-4" />
                        </div>
                    )}
                </div>

                {/* Value */}
                <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2 flex-wrap">
                        <span
                            className={cn(
                                "kpi-value font-display font-bold text-text-app tracking-tight leading-none",
                                "group-hover:gradient-text transition-all duration-300",
                                valueLength > 12
                                    ? "text-sm md:text-xl"
                                    : "text-lg sm:text-xl md:text-3xl",
                            )}
                        >
                            {value ?? "---"}
                        </span>
                        {trend && (
                            <span
                                className={cn(
                                    "inline-flex items-center px-1.5 py-0.5 rounded-full border text-[9px] font-bold leading-none",
                                    trendStyles[trend],
                                )}
                            >
                                {trend === "up"
                                    ? "▲"
                                    : trend === "down"
                                      ? "▼"
                                      : "•"}
                            </span>
                        )}
                    </div>
                    {subValue && (
                        <span className="text-[9px] md:text-[10px] font-medium uppercase tracking-wider text-muted-app/80 wrap-break-word whitespace-normal mt-0.5">
                            {subValue}
                        </span>
                    )}
                </div>
            </div>

            {/* Progress bar */}
            <div className="relative z-10 w-full mt-auto pt-3 md:pt-4">
                <div className="progress-track">
                    <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: "70%" }}
                        viewport={{ once: true }}
                        transition={{
                            duration: 1.1,
                            ease: [0.16, 1, 0.3, 1],
                            delay: 0.1,
                        }}
                        className={cn("progress-fill", fill)}
                        style={{ background: undefined }}
                    />
                </div>
            </div>

            {/* Subtle ghost icon */}
            {Icon && (
                <div
                    className="absolute -right-4 -bottom-4 opacity-[0.02] group-hover:opacity-[0.055]
                                group-hover:scale-110 transition-all duration-500 pointer-events-none rotate-[-12deg]"
                >
                    <Icon size={80} className="md:w-24 md:h-24" />
                </div>
            )}
        </Card>
    );
}
