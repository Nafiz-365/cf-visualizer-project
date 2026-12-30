import React from "react";
import {
    Trophy,
    TrendingUp,
    Award,
    Users,
    Calendar,
    CheckCircle2,
    Zap,
    Binary,
    Shield,
    Sparkles,
    Clock,
    Target,
} from "lucide-react";

import { Card, StatCard } from "../ui/Card";
import { RatingChart } from "../charts/RatingChart";
import { ActivityHeatmap } from "../charts/ActivityHeatmap";
import { UpcomingContests } from "../UpcomingContests";

function OverviewTabImpl({
    user,
    analytics,
    ratingHistory,
    focusTopic,
    nextMilestone,
    loadingInsights,
    aiInsights,
    submissions,
    heatmapAnchor,
    setHeatmapAnchor,
    heatmapRange,
    setHeatmapRange,
}: any) {
    const maxDeltaValue =
        analytics?.maxDelta != null && analytics.maxDelta > 0
            ? `+${analytics.maxDelta}`
            : (analytics?.maxDelta ?? "—");

    return (
        <div className="space-y-5 md:space-y-6">
            {/* Hero Summary Bento */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 md:gap-6 items-stretch">
                <Card className="xl:col-span-8 p-5 sm:p-7 md:p-8 bg-linear-to-br from-brand-primary/10 via-card-app/75 to-brand-secondary/8 border-white/10 relative overflow-hidden group flex flex-col justify-between">
                    <div className="absolute -top-24 -right-24 w-72 h-72 bg-brand-primary/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute bottom-4 right-6 opacity-[0.04] pointer-events-none">
                        <Trophy size={120} />
                    </div>

                    <div className="relative z-10">
                        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-brand-primary/10 border border-brand-primary/20 mb-4">
                            <span className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-pulse" />
                            <span className="text-[10px] font-mono font-bold text-brand-primary uppercase tracking-[0.16em]">
                                Profile Summary
                            </span>
                        </div>

                        <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-bold text-text-app leading-tight tracking-tight">
                            Strongest in{" "}
                            <span className="text-brand-primary capitalize">
                                {analytics?.bestTag || "N/A"}
                            </span>{" "}
                            at{" "}
                            <span className="text-brand-secondary kpi-value">
                                {analytics?.avgDifficulty || "—"}
                            </span>{" "}
                            avg
                        </h2>

                        <p className="mt-3 text-xs sm:text-sm md:text-base text-muted-app leading-relaxed max-w-2xl">
                            <span className="text-text-app font-semibold kpi-value">
                                {analytics?.totalSolved ?? 0}
                            </span>{" "}
                            unique problems solved with{" "}
                            <span className="text-text-app font-semibold kpi-value">
                                {analytics?.accuracy ?? 0}%
                            </span>{" "}
                            accuracy across{" "}
                            <span className="text-text-app font-semibold kpi-value">
                                {ratingHistory.length}
                            </span>{" "}
                            rated contests.
                        </p>
                    </div>

                    <div className="relative z-10 mt-6 pt-5 border-t border-white/8 flex flex-wrap items-center gap-x-6 gap-y-3">
                        <div className="space-y-0.5">
                            <p className="text-[10px] font-semibold text-muted-app/75 uppercase tracking-wider flex items-center gap-1.5">
                                <Clock size={11} className="text-brand-primary" />
                                Peak Hour
                            </p>
                            <p className="text-sm font-display font-semibold text-text-app kpi-value">
                                {analytics?.peakHour ?? "—"}
                            </p>
                        </div>
                        <div className="hidden sm:block w-px h-7 bg-white/10" />
                        <div className="space-y-0.5">
                            <p className="text-[10px] font-semibold text-muted-app/75 uppercase tracking-wider flex items-center gap-1.5">
                                <Target size={11} className="text-brand-secondary" />
                                Top Tag
                            </p>
                            <p className="text-sm font-display font-semibold text-text-app capitalize">
                                {analytics?.bestTag || "N/A"}
                            </p>
                        </div>
                        <div className="hidden sm:block w-px h-7 bg-white/10" />
                        <div className="space-y-0.5">
                            <p className="text-[10px] font-semibold text-muted-app/75 uppercase tracking-wider flex items-center gap-1.5">
                                <TrendingUp size={11} className="text-emerald-400" />
                                Next Goal
                            </p>
                            <p className="text-sm font-display font-semibold text-text-app kpi-value">
                                {nextMilestone} RP
                            </p>
                        </div>
                    </div>
                </Card>

                <div className="xl:col-span-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-4">
                    <Card className="p-5 sm:p-6 flex flex-col justify-between relative overflow-hidden">
                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-[10px] font-bold text-brand-primary uppercase tracking-[0.16em]">
                                    Current Rank
                                </span>
                                <div className="w-8 h-8 rounded-lg bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center text-brand-primary shrink-0">
                                    <Zap size={14} />
                                </div>
                            </div>
                            <p className="text-xl sm:text-2xl font-display font-bold text-text-app leading-tight kpi-value">
                                {user.rating ?? "Unrated"}
                            </p>
                            <p className="text-xs text-muted-app mt-1 capitalize">
                                {user.rank || "Unranked"}
                            </p>
                        </div>
                    </Card>

                    <Card className="p-5 sm:p-6 flex flex-col justify-between relative overflow-hidden">
                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-[10px] font-bold text-brand-secondary uppercase tracking-[0.16em]">
                                    Peak Record
                                </span>
                                <div className="w-8 h-8 rounded-lg bg-brand-secondary/10 border border-brand-secondary/20 flex items-center justify-center text-brand-secondary shrink-0">
                                    <Shield size={14} />
                                </div>
                            </div>
                            <p className="text-xl sm:text-2xl font-display font-bold text-text-app leading-tight kpi-value">
                                {user.maxRating ?? "—"}
                            </p>
                            <p className="text-xs text-muted-app mt-1 capitalize">
                                Best: {user.maxRank || "Unranked"}
                            </p>
                        </div>
                    </Card>
                </div>
            </div>

            {/* Performance Snapshot + AI Next Move */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6 items-stretch">
                <Card className="lg:col-span-7 p-5 sm:p-6">
                    <div className="relative z-10">
                        <div className="flex items-center justify-between gap-3 mb-4">
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-app/75">
                                    Performance Snapshot
                                </p>
                                <h3 className="text-base sm:text-lg font-display font-bold text-text-app mt-0.5">
                                    Key signals from recent activity
                                </h3>
                            </div>
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[10px] font-mono font-semibold text-emerald-400">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                Live
                            </span>
                        </div>
                        <div className="grid gap-3 grid-cols-1 sm:grid-cols-2">
                            <div className="rounded-xl border border-white/8 bg-white/3 p-3.5">
                                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-app/75">
                                    Momentum
                                </p>
                                <p className="mt-1 text-sm font-semibold text-text-app">
                                    {Number(analytics?.maxDelta ?? 0) > 0
                                        ? "Rising"
                                        : "Steady"}
                                </p>
                                <p className="mt-0.5 text-[11px] text-muted-app/75 kpi-value">
                                    {analytics?.maxDelta
                                        ? `Best gain +${analytics.maxDelta}`
                                        : "No big swings yet"}
                                </p>
                            </div>
                            <div className="rounded-xl border border-white/8 bg-white/3 p-3.5">
                                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-app/75">
                                    Accuracy
                                </p>
                                <p className="mt-1 text-sm font-semibold text-text-app kpi-value">
                                    {analytics?.accuracy ?? 0}%
                                </p>
                                <p className="mt-0.5 text-[11px] text-muted-app/75">
                                    Accepted vs total submissions
                                </p>
                            </div>
                            <div className="rounded-xl border border-white/8 bg-white/3 p-3.5">
                                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-app/75">
                                    Focus Topic
                                </p>
                                <p className="mt-1 text-sm font-semibold text-text-app capitalize">
                                    {focusTopic}
                                </p>
                                <p className="mt-0.5 text-[11px] text-muted-app/75">
                                    Strongest recurring tag
                                </p>
                            </div>
                            <div className="rounded-xl border border-white/8 bg-white/3 p-3.5">
                                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-app/75">
                                    Peak Window
                                </p>
                                <p className="mt-1 text-sm font-semibold text-text-app kpi-value">
                                    {analytics?.peakHour || "—"}
                                </p>
                                <p className="mt-0.5 text-[11px] text-muted-app/75">
                                    Most active solving hour
                                </p>
                            </div>
                        </div>
                    </div>
                </Card>

                <Card className="lg:col-span-5 p-5 sm:p-6 bg-linear-to-br from-brand-secondary/8 via-card-app/75 to-transparent flex flex-col justify-between">
                    <div className="relative z-10 flex flex-col h-full justify-between gap-4">
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-lg bg-brand-secondary/10 border border-brand-secondary/20 flex items-center justify-center text-brand-secondary shrink-0">
                                    <Sparkles size={15} />
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-app/75 leading-none">
                                        AI Coaching
                                    </p>
                                    <h3 className="text-base font-display font-bold text-text-app mt-1 leading-none">
                                        Next Move
                                    </h3>
                                </div>
                            </div>
                            <span className="rounded-full bg-brand-secondary/10 border border-brand-secondary/20 px-2.5 py-0.5 text-[10px] font-semibold text-brand-secondary">
                                Insight
                            </span>
                        </div>

                        <div className="rounded-xl border border-white/8 bg-white/3 p-4 flex-1">
                            {loadingInsights ? (
                                <div className="space-y-2 animate-pulse">
                                    <div className="h-3 w-28 rounded bg-white/10" />
                                    <div className="h-4 w-full rounded bg-white/8" />
                                    <div className="h-4 w-4/5 rounded bg-white/8" />
                                </div>
                            ) : (
                                <>
                                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-brand-secondary">
                                        {aiInsights[0]?.title || "Strategic Edge"}
                                    </p>
                                    <p className="mt-2 text-xs sm:text-sm font-medium text-text-app/95 leading-relaxed">
                                        {aiInsights[0]?.desc ||
                                            `Practice ${focusTopic} problems around ${nextMilestone} RP to build consistency.`}
                                    </p>
                                </>
                            )}
                        </div>

                        <div className="flex items-center justify-between gap-2 rounded-xl border border-brand-primary/15 bg-brand-primary/6 px-3.5 py-2.5">
                            <div className="min-w-0">
                                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-app/75">
                                    Suggested Focus
                                </p>
                                <p className="text-xs sm:text-sm font-semibold text-text-app truncate capitalize kpi-value">
                                    {focusTopic} · {analytics?.accuracy ?? 0}% accuracy
                                </p>
                            </div>
                            <span className="rounded-full bg-brand-primary/15 border border-brand-primary/20 px-2.5 py-0.5 text-[10px] font-semibold text-brand-primary shrink-0">
                                Ready
                            </span>
                        </div>
                    </div>
                </Card>
            </div>

            {/* KPI Stat Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 md:gap-4">
                <StatCard
                    label="Total Solved"
                    value={analytics?.totalSolved}
                    subValue="Unique Problems"
                    icon={CheckCircle2}
                />
                <StatCard
                    label="Accuracy"
                    value={`${analytics?.accuracy ?? 0}%`}
                    subValue="Accepted Rate"
                    icon={Zap}
                    color="bg-orange-500/10 text-orange-400"
                />
                <StatCard
                    label="Avg Difficulty"
                    value={analytics?.avgDifficulty}
                    subValue="Problem Rating"
                    icon={Binary}
                    color="bg-brand-secondary/10 text-brand-secondary"
                />
                <StatCard
                    label="Best Rank"
                    value={user.maxRank}
                    subValue="Historical Peak"
                    icon={Award}
                    color="bg-emerald-500/10 text-emerald-400"
                />
                <div className="col-span-2 md:col-span-1">
                    <StatCard
                        label="Contests"
                        value={analytics?.contestCount}
                        subValue="Rated Rounds"
                        icon={Users}
                        color="bg-blue-500/10 text-blue-400"
                    />
                </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
                <StatCard
                    label="Max Delta"
                    value={maxDeltaValue}
                    subValue="Highest Gain"
                    icon={TrendingUp}
                    trend="up"
                    color="bg-emerald-500/10 text-emerald-400"
                />
                <StatCard
                    label="Min Delta"
                    value={analytics?.minDelta}
                    subValue="Deepest Drop"
                    icon={TrendingUp}
                    trend="down"
                    color="bg-rose-500/10 text-rose-400"
                />
                <div className="col-span-2 md:col-span-1">
                    <StatCard
                        label="Success Rate"
                        value={`${analytics?.deltaSuccessRate ?? 0}%`}
                        subValue="Positive Contests"
                        icon={TrendingUp}
                        color="bg-brand-primary/10 text-brand-primary"
                    />
                </div>
            </div>

            {/* Rating History Chart */}
            <Card className="p-4 sm:p-6 md:p-8 relative overflow-visible!">
                <div className="relative z-10 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between mb-5 md:mb-7 pb-4 border-b border-white/8">
                    <div>
                        <h3 className="text-lg md:text-2xl font-display font-bold text-text-app tracking-tight">
                            Rating History
                        </h3>
                        <p className="text-xs font-mono text-muted-app/75 mt-1 kpi-value">
                            {ratingHistory.length} rated contests
                        </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-brand-primary/10 border border-brand-primary/20 rounded-full text-[10px] font-semibold text-brand-primary uppercase tracking-wider">
                        <span className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-pulse" />
                        Live Data
                    </span>
                </div>
                <div className="relative z-10 h-60 sm:h-72 md:h-96 min-w-0">
                    <RatingChart data={ratingHistory} />
                </div>
            </Card>

            {/* Activity Heatmap */}
            <Card className="p-4 sm:p-6 md:p-8 relative overflow-visible!">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-5 md:mb-7 pb-4 border-b border-white/8 relative z-10">
                    <div>
                        <h3 className="text-lg md:text-2xl font-display font-bold text-text-app tracking-tight">
                            Solving Activity
                        </h3>
                        <p className="text-xs font-mono text-muted-app/75 mt-1">
                            Pick a date to inspect your daily submissions
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/4 px-3 py-1.5 text-xs text-muted-app hover:border-white/20 transition-colors">
                            <Calendar size={13} className="text-brand-primary shrink-0" />
                            <input
                                type="date"
                                value={heatmapAnchor}
                                onChange={(e) => setHeatmapAnchor(e.target.value)}
                                className="min-w-28 bg-transparent text-xs font-mono font-medium text-text-app outline-none"
                            />
                        </label>
                        <select
                            value={heatmapRange}
                            onChange={(e) =>
                                setHeatmapRange(
                                    e.target.value as "30" | "90" | "180" | "365",
                                )
                            }
                            className="rounded-xl border border-white/10 bg-white/4 px-3 py-1.5 text-xs font-mono font-semibold text-text-app outline-none hover:border-white/20 transition-colors cursor-pointer"
                        >
                            <option value="30">30 Days</option>
                            <option value="90">90 Days</option>
                            <option value="180">180 Days</option>
                            <option value="365">1 Year</option>
                        </select>
                    </div>
                </div>
                <div className="relative z-10 min-w-0">
                    <ActivityHeatmap
                        submissions={submissions}
                        anchorDate={heatmapAnchor}
                        rangeDays={parseInt(heatmapRange)}
                    />
                </div>
            </Card>

            {/* Upcoming Contests */}
            <Card className="p-4 sm:p-6 md:p-8">
                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-5 pb-4 border-b border-white/8">
                        <div className="w-9 h-9 rounded-xl bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center text-brand-primary shrink-0">
                            <Calendar size={16} />
                        </div>
                        <div>
                            <h3 className="text-base sm:text-lg font-display font-bold text-text-app leading-tight">
                                Upcoming Contests
                            </h3>
                            <p className="text-xs text-muted-app/75">
                                Official Codeforces schedule
                            </p>
                        </div>
                    </div>
                    <UpcomingContests />
                </div>
            </Card>
        </div>
    );
}

export const OverviewTab = React.memo(OverviewTabImpl);
