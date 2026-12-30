import React from "react";
import { motion, AnimatePresence } from "motion/react";
import {
    Milestone,
    Brain,
    MessageSquare,
    Sparkles,
    Activity,
    BarChart3,
} from "lucide-react";
import { Card } from "../ui/Card";
import { AIRoadmap } from "../AIRoadmap";
import { AIChatCoach } from "../AIChatCoach";
import { AIWeaknessAnalyzer } from "../AIWeaknessAnalyzer";
import { cn } from "../../lib/utils";

function AiTabImpl({
    user,
    ratingHistory,
    submissions,
    analytics,
    activeAiTool,
    setActiveAiTool,
    aiInsights,
    loadingInsights,
    liveSessionStats,
}: any) {
    return (
        <>
            <div className="space-y-5 md:space-y-6">
                {/* AI Command Center Header */}
                <div className="rounded-3xl border border-white/10 bg-linear-to-br from-brand-primary/10 via-card-app/75 to-brand-secondary/8 backdrop-blur-2xl p-5 sm:p-6 relative overflow-hidden shadow-[0_12px_40px_-18px_rgba(0,0,0,0.65)]">
                    <div className="absolute -top-24 -right-24 w-72 h-72 bg-brand-primary/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="relative z-10 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">
                        <div className="min-w-0">
                            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-brand-primary/20 bg-brand-primary/10 mb-3">
                                <span className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-pulse" />
                                <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-brand-primary font-bold">
                                    AI Coach
                                </span>
                            </div>
                            <h2 className="text-2xl md:text-3xl font-display font-bold text-text-app tracking-tight">
                                AI Command Center
                            </h2>
                            <p className="text-xs sm:text-sm text-muted-app mt-1.5 leading-relaxed max-w-xl">
                                Chat with your coach, generate a personal
                                training roadmap, and scan your weakest topics.
                            </p>
                        </div>
                        <div className="inline-flex flex-wrap gap-1 p-1 rounded-2xl border border-white/10 bg-white/4 backdrop-blur-md w-full sm:w-auto">
                            {[
                                {
                                    id: "chat",
                                    label: "Chat Coach",
                                    icon: MessageSquare,
                                },
                                {
                                    id: "roadmap",
                                    label: "Roadmap",
                                    icon: Milestone,
                                },
                                {
                                    id: "weakness",
                                    label: "Weaknesses",
                                    icon: Brain,
                                },
                            ].map((tool) => {
                                const ToolIcon = tool.icon;
                                const isSelected = activeAiTool === tool.id;
                                return (
                                    <button
                                        key={tool.id}
                                        type="button"
                                        onClick={() =>
                                            setActiveAiTool(tool.id as any)
                                        }
                                        className={cn(
                                            "flex-1 sm:flex-initial flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all duration-200 cursor-pointer whitespace-nowrap",
                                            isSelected
                                                ? "bg-white/12 text-text-app border border-white/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                                                : "text-muted-app border border-transparent hover:text-text-app hover:bg-white/6",
                                        )}
                                    >
                                        <ToolIcon
                                            size={14}
                                            className={
                                                isSelected
                                                    ? "text-brand-primary"
                                                    : ""
                                            }
                                        />
                                        {tool.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Sub-tool panels */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeAiTool}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -15 }}
                        transition={{ duration: 0.3 }}
                    >
                        {activeAiTool === "chat" && (
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-6 items-start">
                                {/* AI Chat Coach - Main Window (single Card to avoid double border/padding) */}
                                <div className="lg:col-span-8 min-w-0">
                                    <AIChatCoach
                                        user={user}
                                        submissions={submissions}
                                        analytics={analytics}
                                        ratingHistory={ratingHistory}
                                    />
                                </div>

                                {/* Side Insights Panel */}
                                <div className="lg:col-span-4 min-w-0 space-y-4">
                                    {/* Dynamic Focus Recommendation */}
                                    <Card className="p-5 bg-brand-primary/5 border-brand-primary/15">
                                        <div className="relative z-10 space-y-2.5">
                                            <div className="flex items-center gap-2">
                                                <div className="w-7 h-7 rounded-lg bg-brand-primary/12 border border-brand-primary/20 flex items-center justify-center text-brand-primary shrink-0">
                                                    <Sparkles size={13} />
                                                </div>
                                                <h4 className="text-xs font-bold text-text-app">
                                                    Suggested Focus
                                                </h4>
                                            </div>
                                            {analytics ? (
                                                <>
                                                    <p className="text-xs sm:text-[13px] font-medium text-text-app/95 leading-relaxed">
                                                        Prioritize{" "}
                                                        <span className="text-brand-primary font-semibold capitalize">
                                                            {analytics.bestTag}
                                                        </span>{" "}
                                                        and target problems
                                                        rated{" "}
                                                        <span className="text-brand-primary font-mono font-semibold kpi-value">
                                                            {(user?.rating ??
                                                                800) + 100}
                                                            –
                                                            {Math.min(
                                                                (user?.rating ??
                                                                    800) + 300,
                                                                3500,
                                                            )}
                                                        </span>
                                                        .
                                                    </p>
                                                    <p className="text-[11px] text-muted-app leading-relaxed kpi-value">
                                                        Your{" "}
                                                        {
                                                            analytics.deltaSuccessRate
                                                        }
                                                        % positive contest rate
                                                        and {analytics.accuracy}
                                                        % accuracy suggest{" "}
                                                        {Number(
                                                            analytics.deltaSuccessRate,
                                                        ) >= 50
                                                            ? "pushing into harder Div 2 C/D problems."
                                                            : "consistent practice for your next jump."}
                                                    </p>
                                                </>
                                            ) : (
                                                <p className="text-xs text-muted-app/70">
                                                    Loading profile data…
                                                </p>
                                            )}
                                        </div>
                                    </Card>

                                    {/* Live Session Stats */}
                                    <Card className="p-5">
                                        <div className="relative z-10 space-y-3.5">
                                            <div className="flex items-center gap-2 pb-2.5 border-b border-white/8">
                                                <Activity
                                                    size={14}
                                                    className="text-brand-primary"
                                                />
                                                <h4 className="text-xs font-bold text-text-app">
                                                    Session Stats
                                                </h4>
                                            </div>
                                            {[
                                                {
                                                    label: "Intensity",
                                                    value: liveSessionStats.intensity,
                                                    color:
                                                        liveSessionStats.intensity ===
                                                        "High"
                                                            ? "text-emerald-400"
                                                            : liveSessionStats.intensity ===
                                                                "Medium"
                                                              ? "text-amber-400"
                                                              : "text-orange-400",
                                                },
                                                {
                                                    label: "Streak",
                                                    value:
                                                        liveSessionStats.streak >
                                                        0
                                                            ? `${liveSessionStats.streak} day${liveSessionStats.streak !== 1 ? "s" : ""}`
                                                            : "No streak",
                                                    color:
                                                        liveSessionStats.streak >
                                                        7
                                                            ? "text-emerald-400"
                                                            : liveSessionStats.streak >
                                                                2
                                                              ? "text-brand-primary"
                                                              : "text-muted-app",
                                                },
                                                {
                                                    label: "Efficiency",
                                                    value: liveSessionStats.efficiency,
                                                    color:
                                                        Number(
                                                            analytics?.accuracy ??
                                                                0,
                                                        ) >= 70
                                                            ? "text-emerald-400"
                                                            : Number(
                                                                    analytics?.accuracy ??
                                                                        0,
                                                                ) >= 50
                                                              ? "text-amber-400"
                                                              : "text-orange-400",
                                                },
                                            ].map((item) => (
                                                <div
                                                    key={item.label}
                                                    className="flex items-center justify-between gap-2"
                                                >
                                                    <span className="text-xs text-muted-app">
                                                        {item.label}
                                                    </span>
                                                    <span
                                                        className={cn(
                                                            "kpi-value text-xs font-semibold",
                                                            item.color,
                                                        )}
                                                    >
                                                        {item.value}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </Card>

                                    {/* At a Glance Card */}
                                    <Card className="p-5">
                                        <div className="relative z-10 space-y-3.5">
                                            <div className="flex items-center gap-2 pb-2.5 border-b border-white/8">
                                                <BarChart3
                                                    size={14}
                                                    className="text-brand-secondary"
                                                />
                                                <h4 className="text-xs font-bold text-text-app">
                                                    At a Glance
                                                </h4>
                                            </div>
                                            {[
                                                {
                                                    label: "Contests",
                                                    value:
                                                        analytics?.contestCount ??
                                                        0,
                                                    color: "text-brand-secondary",
                                                },
                                                {
                                                    label: "Avg Rank",
                                                    value: analytics?.avgRank
                                                        ? `#${analytics.avgRank}`
                                                        : "—",
                                                    color: "text-text-app",
                                                },
                                                {
                                                    label: "Best Delta",
                                                    value: analytics?.maxDelta
                                                        ? `+${analytics.maxDelta}`
                                                        : "—",
                                                    color: "text-emerald-400",
                                                },
                                            ].map((item) => (
                                                <div
                                                    key={item.label}
                                                    className="flex items-center justify-between gap-2"
                                                >
                                                    <span className="text-xs text-muted-app">
                                                        {item.label}
                                                    </span>
                                                    <span
                                                        className={cn(
                                                            "kpi-value text-xs font-mono font-semibold",
                                                            item.color,
                                                        )}
                                                    >
                                                        {item.value}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </Card>
                                </div>
                            </div>
                        )}

                        {activeAiTool === "roadmap" && (
                            <Card className="p-0 overflow-hidden flex flex-col h-full">
                                <div className="p-5 md:p-6 border-b border-white/8 bg-linear-to-r from-brand-primary/10 via-transparent to-transparent">
                                    <h3 className="text-lg font-display font-bold text-text-app">
                                        Growth Roadmap
                                    </h3>
                                    <p className="text-[11px] font-mono text-muted-app/75 mt-1">
                                        Personalized training plan
                                    </p>
                                </div>
                                <div className="p-5 md:p-6 flex-1">
                                    <AIRoadmap
                                        user={user}
                                        submissions={submissions}
                                        analytics={analytics}
                                    />
                                </div>
                            </Card>
                        )}

                        {activeAiTool === "weakness" && (
                            <Card className="p-5 md:p-7 relative overflow-hidden">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-10 h-10 rounded-xl bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center shrink-0">
                                        <Brain
                                            className="text-brand-primary"
                                            size={20}
                                        />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-display font-bold text-text-app">
                                            Weakness Analysis
                                        </h3>
                                        <p className="text-[11px] font-mono text-muted-app/75">
                                            Topic-by-topic solve rate diagnostics
                                        </p>
                                    </div>
                                </div>
                                <AIWeaknessAnalyzer
                                    submissions={submissions}
                                    analytics={analytics}
                                    currentRating={user?.rating ?? 800}
                                />
                            </Card>
                        )}
                    </motion.div>
                </AnimatePresence>
            </div>
        </>
    );
}

export const AiTab = React.memo(AiTabImpl);
