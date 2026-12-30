import React from "react";
import {
    Trophy,
    TrendingUp,
    Users,
    Calendar,
    Zap,
    BarChart3,
    Binary,
    History as HistoryIcon,
    Award,
    Clock,
    Layers,
    Compass,
} from "lucide-react";

import { Card, StatCard } from "../ui/Card";
import { ContestHeatmap } from "../charts/ContestHeatmap";
import { SolvedByRating } from "../charts/SolvedByRating";
import { ProblemLevelStats } from "../charts/ProblemLevelStats";
import { ContestHistory } from "../ContestHistory";
import { RadarStrength } from "../RadarStrength";
import { ProblemDistribution } from "../ProblemDistribution";

function AnalyticsTabImpl({
    analytics,
    submissions,
    ratingHistory,
}: any) {
    const maxDeltaValue =
        analytics?.maxDelta != null
            ? analytics.maxDelta > 0
                ? `+${analytics.maxDelta}`
                : `${analytics.maxDelta}`
            : "—";

    const successRateValue =
        analytics?.deltaSuccessRate != null
            ? `${analytics.deltaSuccessRate}%`
            : "0%";

    return (
        <div className="space-y-5 md:space-y-6">
            {/* Header Bento (matches Overview / AI / Prep / Social / Contest Analyzer / Predictor / Saved) */}
            <div className="rounded-3xl border border-white/10 bg-linear-to-br from-brand-primary/10 via-card-app/75 to-brand-secondary/8 backdrop-blur-2xl p-5 sm:p-6 relative overflow-hidden shadow-[0_12px_40px_-18px_rgba(0,0,0,0.65)]">
                <div className="absolute -top-24 -right-24 w-72 h-72 bg-brand-primary/10 rounded-full blur-3xl pointer-events-none" />
                <div className="relative z-10 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">
                    <div className="min-w-0">
                        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-brand-primary/20 bg-brand-primary/10 mb-3">
                            <BarChart3
                                size={11}
                                className="text-brand-primary"
                            />
                            <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-brand-primary font-bold">
                                Analytics
                            </span>
                        </div>
                        <h2 className="text-2xl md:text-3xl font-display font-bold text-text-app tracking-tight">
                            Analytics at a Glance
                        </h2>
                        <p className="text-xs sm:text-sm text-muted-app mt-1.5 leading-relaxed max-w-xl">
                            Deep breakdowns of problem difficulty, topic
                            strengths, contest frequency, and rating history.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 shrink-0">
                        <div className="rounded-2xl border border-white/10 bg-white/4 px-4 py-3 min-w-0">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-app/75 flex items-center gap-1.5">
                                <Award
                                    size={11}
                                    className="text-brand-primary"
                                />
                                Best Tag
                            </p>
                            <p className="mt-1 text-sm font-semibold text-text-app capitalize truncate">
                                {analytics?.bestTag || "N/A"}
                            </p>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/4 px-4 py-3 min-w-0">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-app/75 flex items-center gap-1.5">
                                <Clock
                                    size={11}
                                    className="text-brand-secondary"
                                />
                                Peak Hour
                            </p>
                            <p className="mt-1 text-sm font-semibold text-text-app kpi-value">
                                {analytics?.peakHour ?? "—"}
                            </p>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/4 px-4 py-3 min-w-0">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-app/75 flex items-center gap-1.5">
                                <TrendingUp
                                    size={11}
                                    className="text-emerald-400"
                                />
                                Positive Rounds
                            </p>
                            <p className="mt-1 text-sm font-semibold text-text-app kpi-value">
                                {successRateValue}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* KPI Strip */}
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 md:gap-4">
                <StatCard
                    label="Total Solved"
                    value={analytics?.totalSolved ?? 0}
                    subValue="Unique Problems"
                    icon={Layers}
                />
                <StatCard
                    label="Avg Difficulty"
                    value={analytics?.avgDifficulty ?? 0}
                    subValue="Problem Rating"
                    icon={Binary}
                    color="bg-brand-secondary/10 text-brand-secondary"
                />
                <StatCard
                    label="Accuracy"
                    value={`${analytics?.accuracy ?? 0}%`}
                    subValue="Accepted Rate"
                    icon={Zap}
                    color="bg-orange-500/10 text-orange-400"
                />
                <StatCard
                    label="Contests"
                    value={analytics?.contestCount ?? 0}
                    subValue="Rated Rounds"
                    icon={Users}
                    color="bg-blue-500/10 text-blue-400"
                />
                <div className="col-span-2 md:col-span-1">
                    <StatCard
                        label="Best Delta"
                        value={maxDeltaValue}
                        subValue="Highest Gain"
                        icon={TrendingUp}
                        color="bg-emerald-500/10 text-emerald-400"
                    />
                </div>
            </div>

            {/* Distribution + Tag Strengths */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 md:gap-6">
                <Card className="p-4 sm:p-6 md:p-7 overflow-visible! min-w-0">
                    <div className="relative z-10 mb-5 pb-4 border-b border-white/8 flex items-start justify-between gap-3">
                        <div>
                            <h3 className="text-base sm:text-lg font-display font-bold text-text-app">
                                Problem Distribution
                            </h3>
                            <p className="text-xs text-muted-app/75 mt-1">
                                Solved problems grouped across difficulty bands
                            </p>
                        </div>
                        <div className="w-8 h-8 rounded-lg bg-brand-secondary/10 border border-brand-secondary/20 flex items-center justify-center text-brand-secondary shrink-0">
                            <Binary size={15} />
                        </div>
                    </div>
                    <div className="relative z-10 min-w-0">
                        <ProblemDistribution submissions={submissions} />
                    </div>
                </Card>

                <Card className="p-4 sm:p-6 md:p-7 overflow-visible! min-w-0">
                    <div className="relative z-10 mb-5 pb-4 border-b border-white/8 flex items-start justify-between gap-3">
                        <div>
                            <h3 className="text-base sm:text-lg font-display font-bold text-text-app">
                                Tag Strengths
                            </h3>
                            <p className="text-xs text-muted-app/75 mt-1">
                                Your strongest recurring problem topics
                            </p>
                        </div>
                        <div className="w-8 h-8 rounded-lg bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center text-brand-primary shrink-0">
                            <Compass size={15} />
                        </div>
                    </div>
                    <div className="relative z-10 min-w-0">
                        <RadarStrength submissions={submissions} />
                    </div>
                </Card>
            </div>

            {/* Solved by Rating + Contest Heatmap */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 md:gap-6">
                <Card className="p-4 sm:p-6 md:p-7 overflow-visible! min-w-0">
                    <div className="relative z-10 mb-5 pb-4 border-b border-white/8 flex items-start justify-between gap-3">
                        <div>
                            <h3 className="text-base sm:text-lg font-display font-bold text-text-app">
                                Solved by Rating
                            </h3>
                            <p className="text-xs text-muted-app/75 mt-1">
                                Accepted solutions by exact problem rating
                            </p>
                        </div>
                        <div className="w-8 h-8 rounded-lg bg-brand-secondary/10 border border-brand-secondary/20 flex items-center justify-center text-brand-secondary shrink-0">
                            <Trophy size={15} />
                        </div>
                    </div>
                    <div className="relative z-10 min-w-0">
                        <SolvedByRating submissions={submissions} />
                    </div>
                </Card>

                <Card className="p-4 sm:p-6 md:p-7 overflow-visible! min-w-0">
                    <div className="relative z-10 mb-5 pb-4 border-b border-white/8 flex items-start justify-between gap-3">
                        <div>
                            <h3 className="text-base sm:text-lg font-display font-bold text-text-app">
                                Contest Heatmap
                            </h3>
                            <p className="text-xs text-muted-app/75 mt-1">
                                Frequency of rated contests across the year
                            </p>
                        </div>
                        <div className="w-8 h-8 rounded-lg bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center text-brand-primary shrink-0">
                            <Calendar size={15} />
                        </div>
                    </div>
                    <div className="relative z-10 min-w-0">
                        <ContestHeatmap history={ratingHistory} />
                    </div>
                </Card>
            </div>

            {/* Problem Level Stats */}
            <Card className="p-4 sm:p-6 md:p-7 overflow-visible! min-w-0">
                <div className="relative z-10 mb-5 pb-4 border-b border-white/8 flex items-start justify-between gap-3">
                    <div>
                        <h3 className="text-base sm:text-lg font-display font-bold text-text-app">
                            Problem Level Stats
                        </h3>
                        <p className="text-xs text-muted-app/75 mt-1">
                            Solve count and success rate across indices (A, B,
                            C…)
                        </p>
                    </div>
                    <div className="w-8 h-8 rounded-lg bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center text-brand-primary shrink-0">
                        <BarChart3 size={15} />
                    </div>
                </div>
                <div className="relative z-10 min-w-0">
                    <ProblemLevelStats submissions={submissions} />
                </div>
            </Card>

            {/* Contest History */}
            <Card className="p-4 sm:p-6 md:p-7 min-w-0">
                <div className="relative z-10">
                    <div className="flex items-start justify-between gap-3 mb-5 pb-4 border-b border-white/8">
                        <div>
                            <h3 className="text-base sm:text-lg font-display font-bold text-text-app">
                                Contest History
                            </h3>
                            <p className="text-xs text-muted-app/75 mt-1">
                                Official rated contest performance over time
                            </p>
                        </div>
                        <div className="w-8 h-8 rounded-lg bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center text-brand-primary shrink-0">
                            <HistoryIcon size={15} />
                        </div>
                    </div>
                    <div className="min-w-0">
                        <ContestHistory ratingHistory={ratingHistory} />
                    </div>
                </div>
            </Card>
        </div>
    );
}

export const AnalyticsTab = React.memo(AnalyticsTabImpl);
