import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { Milestone, Brain, MessageSquare } from "lucide-react";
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
            <div className="space-y-6 md:space-y-8">
                {/* AI Command Center Header */}
                <div className="rounded-3xl border border-white/10 bg-linear-to-br from-brand-primary/10 via-card-app/70 to-brand-secondary/8 backdrop-blur-2xl p-6 relative overflow-hidden shadow-[0_12px_40px_-18px_rgba(0,0,0,0.65)]">
                    <div className="absolute -top-24 -right-24 w-72 h-72 bg-brand-primary/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="relative z-10 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-6">
                        <div>
                            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-brand-primary/20 bg-brand-primary/10 mb-3">
                                <span className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-pulse" />
                                <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-brand-primary font-bold">
                                    AI Engine Active
                                </span>
                            </div>
                            <h2 className="text-2xl md:text-3xl font-display font-bold text-text-app tracking-tight">
                                AI Command Center
                            </h2>
                            <p className="text-xs md:text-sm text-muted-app mt-1.5 leading-relaxed max-w-xl">
                                Unlock personalized growth strategies,
                                conversational problem-solving coaching, and
                                real-time behavioral diagnostics.
                            </p>
                        </div>
                        <div className="inline-flex flex-wrap gap-1 p-1 rounded-2xl border border-white/10 bg-white/4 backdrop-blur-md">
                            {[
                                {
                                    id: "chat",
                                    label: "Chat Coach",
                                    icon: MessageSquare,
                                },
                                {
                                    id: "roadmap",
                                    label: "Growth Roadmap",
                                    icon: Milestone,
                                },
                                {
                                    id: "weakness",
                                    label: "Weakness Diagnostic",
                                    icon: Brain,
                                },
                            ].map((tool) => {
                                const ToolIcon = tool.icon;
                                const isSelected = activeAiTool === tool.id;
                                return (
                                    <button
                                        key={tool.id}
                                        onClick={() =>
                                            setActiveAiTool(tool.id as any)
                                        }
                                        className={cn(
                                            "relative flex items-center gap-2 px-3.5 py-2 rounded-xl text-[11px] font-semibold tracking-wide transition-all duration-200 cursor-pointer",
                                            isSelected
                                                ? "bg-white/12 text-text-app border border-white/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                                                : "text-muted-app border border-transparent hover:text-text-app hover:bg-white/6",
                                        )}
                                    >
                                        <ToolIcon
                                            size={14}
                                            className={isSelected ? "text-brand-primary" : ""}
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
                                <div className="lg:col-span-4 min-w-0 space-y-4 md:space-y-5">
                                    {/* Dynamic Focus Recommendation */}
                                    <Card className="p-5 md:p-6 bg-brand-primary/5 border-brand-primary/15">
                                        <h4 className="text-[10px] font-bold text-brand-primary uppercase tracking-[0.18em] mb-2.5">
                                            Focus Recommendation
                                        </h4>
                                        {analytics ? (
                                            <>
                                                <p className="text-xs font-bold text-text-app mb-1 leading-relaxed">
                                                    Based on your stats,
                                                    prioritize{" "}
                                                    <span className="text-brand-primary">
                                                        {analytics.bestTag}
                                                    </span>{" "}
                                                    and target problems rated{" "}
                                                    <span className="text-brand-primary">
                                                        {(user?.rating ?? 800) +
                                                            100}
                                                        –
                                                        {Math.min(
                                                            (user?.rating ??
                                                                800) + 300,
                                                            3500,
                                                        )}
                                                    </span>
                                                    .
                                                </p>
                                                <p className="text-[10px] text-muted-app/60 leading-relaxed">
                                                    Your{" "}
                                                    {analytics.deltaSuccessRate}
                                                    % contest win rate and{" "}
                                                    {analytics.accuracy}%
                                                    accuracy suggest{" "}
                                                    {Number(
                                                        analytics.deltaSuccessRate,
                                                    ) >= 50
                                                        ? "you\u2019re ready to push harder \u2014 attempt Div 2 C/D problems."
                                                        : "consistency training will drive your next rating breakthrough."}
                                                </p>
                                            </>
                                        ) : (
                                            <p className="text-[10px] text-muted-app/50">
                                                Loading your profile data...
                                            </p>
                                        )}
                                    </Card>

                                    {/* Live Session Stats */}
                                    <Card className="p-5 md:p-6">
                                        <h4 className="text-[10px] font-black text-muted-app uppercase tracking-widest mb-4">
                                            Live Session Stats
                                        </h4>
                                        <div className="space-y-3.5">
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
                                                              ? "text-yellow-400"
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
                                                              : "text-muted-app/50",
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
                                                              ? "text-yellow-400"
                                                              : "text-orange-400",
                                                },
                                            ].map((item) => (
                                                <div
                                                    key={item.label}
                                                    className="flex items-center justify-between"
                                                >
                                                    <span className="text-[10px] font-bold text-muted-app/50 uppercase tracking-wide">
                                                        {item.label}
                                                    </span>
                                                    <span
                                                        className={cn(
                                                            "text-xs font-black uppercase",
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
                                    <Card className="p-5 md:p-6">
                                        <h4 className="text-[10px] font-bold text-muted-app uppercase tracking-[0.18em] mb-4">
                                            At a Glance
                                        </h4>
                                        <div className="space-y-3.5">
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
                                                    className="flex items-center justify-between"
                                                >
                                                    <span className="text-[10px] font-semibold text-muted-app/70 uppercase tracking-wider">
                                                        {item.label}
                                                    </span>
                                                    <span
                                                        className={cn(
                                                            "kpi-value text-xs font-bold",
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
                                        Intelligence Roadmap
                                    </h3>
                                    <p className="text-[10px] font-mono text-muted-app/70 uppercase tracking-[0.18em] mt-1">
                                        AI-generated growth strategy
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
                                            Cognitive Weakness Analysis
                                        </h3>
                                        <p className="text-[10px] font-mono text-muted-app/70 uppercase tracking-[0.18em]">
                                            Automated weakness and skill
                                            diagnostics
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
