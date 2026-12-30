import React, { useMemo } from "react";
import { motion } from "motion/react";
import { Target, Flame, Compass, Award } from "lucide-react";
import { Card } from "../ui/Card";
import { Recommendations } from "../Recommendations";
import { UnsolvedProblems } from "../UnsolvedProblems";
import { PracticeCoach } from "../PracticeCoach";

const RANK_TIERS = [
    { name: "Pupil", min: 0, target: 1200 },
    { name: "Specialist", min: 1200, target: 1400 },
    { name: "Expert", min: 1400, target: 1600 },
    { name: "Candidate Master", min: 1600, target: 1900 },
    { name: "Master", min: 1900, target: 2100 },
    { name: "International Master", min: 2100, target: 2300 },
    { name: "Grandmaster", min: 2300, target: 2400 },
    { name: "Intl. Grandmaster", min: 2400, target: 2600 },
    { name: "Legendary GM", min: 2600, target: 3000 },
];

function getRankProgress(rating: number) {
    if (rating >= 3000) {
        return {
            nextRank: "Legendary GM",
            targetRating: 3000,
            remaining: 0,
            pct: 100,
            isTopTier: true,
        };
    }
    const tier =
        RANK_TIERS.find((t) => rating < t.target) ||
        RANK_TIERS[RANK_TIERS.length - 1];
    const span = Math.max(tier.target - tier.min, 1);
    const pct = Math.min(100, Math.max(0, ((rating - tier.min) / span) * 100));
    return {
        nextRank: tier.name,
        targetRating: tier.target,
        remaining: Math.max(0, tier.target - rating),
        pct: Math.round(pct),
        isTopTier: false,
    };
}

function PrepTabImpl({
    user,
    problemset,
    submissions,
    ratingHistory,
    nextMilestone,
    focusTopic,
}: any) {
    const currentRating = user?.rating ?? 800;
    const rankProgress = useMemo(
        () => getRankProgress(currentRating),
        [currentRating],
    );

    const targetLow = Math.max(currentRating - 100, 800);
    const targetHigh = Math.min(currentRating + 300, 3500);

    return (
        <div className="space-y-5 md:space-y-6">
            {/* Preparation Header Bento */}
            <div className="rounded-3xl border border-white/10 bg-linear-to-br from-brand-primary/10 via-card-app/75 to-brand-secondary/8 backdrop-blur-2xl p-5 sm:p-6 relative overflow-hidden shadow-[0_12px_40px_-18px_rgba(0,0,0,0.65)]">
                <div className="absolute -top-24 -right-24 w-72 h-72 bg-brand-primary/10 rounded-full blur-3xl pointer-events-none" />
                <div className="relative z-10 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">
                    <div className="min-w-0">
                        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-brand-primary/20 bg-brand-primary/10 mb-3">
                            <Target size={11} className="text-brand-primary" />
                            <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-brand-primary font-bold">
                                Study Plan
                            </span>
                        </div>
                        <h2 className="text-2xl md:text-3xl font-display font-bold text-text-app tracking-tight">
                            Preparation
                        </h2>
                        <p className="text-xs sm:text-sm text-muted-app mt-1.5 leading-relaxed max-w-xl">
                            Focused problem picks, unsolved attempts, and a
                            weekly checklist tuned to your current rating.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 shrink-0">
                        <div className="rounded-2xl border border-white/10 bg-white/4 px-4 py-3 backdrop-blur-md min-w-0">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-app/75 flex items-center gap-1.5">
                                <Flame size={11} className="text-brand-amber" />
                                Priority Topic
                            </p>
                            <p className="mt-1 text-sm font-semibold text-text-app capitalize truncate">
                                {focusTopic || "Mixed"}
                            </p>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/4 px-4 py-3 backdrop-blur-md min-w-0">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-app/75 flex items-center gap-1.5">
                                <Compass size={11} className="text-brand-primary" />
                                Target Range
                            </p>
                            <p className="mt-1 text-sm font-semibold text-text-app kpi-value">
                                {targetLow}–{targetHigh}
                            </p>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/4 px-4 py-3 backdrop-blur-md min-w-0">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-app/75 flex items-center gap-1.5">
                                <Award size={11} className="text-brand-secondary" />
                                Next Goal
                            </p>
                            <p className="mt-1 text-sm font-semibold text-text-app kpi-value">
                                {nextMilestone} RP
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Rating Forecast + Progress Check + Weekly Checklist */}
            <PracticeCoach
                user={user}
                ratingHistory={ratingHistory}
                submissions={submissions}
            />

            {/* Problem Lists + Rank Progress */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-6 items-start">
                <div className="lg:col-span-8 grid grid-cols-1 xl:grid-cols-2 gap-5 md:gap-6 min-w-0">
                    <Card className="p-4 sm:p-6 min-w-0">
                        <Recommendations
                            submissions={submissions}
                            problemset={problemset}
                            currentRating={currentRating}
                        />
                    </Card>
                    <Card className="p-4 sm:p-6 min-w-0">
                        <UnsolvedProblems submissions={submissions} />
                    </Card>
                </div>

                <div className="lg:col-span-4 min-w-0">
                    <Card className="p-5 sm:p-6">
                        <div className="relative z-10 space-y-5">
                            <div className="flex items-center justify-between">
                                <h3 className="text-xs font-bold text-text-app uppercase tracking-[0.16em]">
                                    Rank Progress
                                </h3>
                                <span className="text-[10px] font-mono font-semibold text-brand-primary bg-brand-primary/10 border border-brand-primary/20 px-2.5 py-0.5 rounded-full kpi-value">
                                    {currentRating} RP
                                </span>
                            </div>

                            <div className="rounded-2xl border border-white/10 bg-white/4 p-4 sm:p-5 space-y-4">
                                <div>
                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-app/75">
                                        {rankProgress.isTopTier
                                            ? "Highest Tier Reached"
                                            : "Next Rank"}
                                    </p>
                                    <div className="flex items-baseline justify-between gap-2 mt-1">
                                        <span className="text-lg sm:text-xl font-display font-bold text-text-app tracking-tight truncate">
                                            {rankProgress.nextRank}
                                        </span>
                                        <span className="text-xs font-mono font-semibold text-brand-primary shrink-0 kpi-value">
                                            {rankProgress.isTopTier
                                                ? "3000+"
                                                : `${rankProgress.targetRating} RP`}
                                        </span>
                                    </div>
                                </div>

                                <div className="h-2 w-full bg-white/8 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{
                                            width: `${rankProgress.pct}%`,
                                        }}
                                        transition={{
                                            duration: 0.9,
                                            ease: [0.16, 1, 0.3, 1],
                                        }}
                                        className="h-full bg-linear-to-r from-brand-primary to-brand-secondary rounded-full"
                                    />
                                </div>

                                <div className="flex items-center justify-between text-[11px]">
                                    <span className="text-muted-app">
                                        {rankProgress.isTopTier
                                            ? `Peak rating: ${user?.maxRating ?? currentRating}`
                                            : `${rankProgress.remaining} points to go`}
                                    </span>
                                    <span className="font-mono font-semibold text-text-app kpi-value">
                                        {rankProgress.pct}%
                                    </span>
                                </div>
                            </div>

                            <p className="text-[11px] text-muted-app/80 leading-relaxed">
                                Solving 2–3 problems in the{" "}
                                <span className="text-text-app font-medium kpi-value">
                                    {targetLow}–{targetHigh}
                                </span>{" "}
                                range per session gives the best mix of accuracy
                                and growth.
                            </p>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}

export const PrepTab = React.memo(PrepTabImpl);
