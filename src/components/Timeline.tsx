import React, { useMemo } from "react";
import { User, RatingChange, Submission } from "../types";
import { Card } from "./ui/Card";
import {
    Milestone,
    Flag,
    TrendingUp,
    Award,
    Calendar,
    CheckCircle2,
    Sparkles,
    ExternalLink,
} from "lucide-react";
import { format } from "date-fns";
import { motion } from "motion/react";
import { cn } from "../lib/utils";

interface TimelineProps {
    user: User;
    ratingHistory: RatingChange[];
    submissions: Submission[];
}

interface TimelineEvent {
    id: string;
    date: number;
    category: string;
    title: string;
    desc: string;
    icon: React.ElementType;
    tone: string;
    href?: string;
}

const RANK_THRESHOLDS = [
    { rating: 1200, name: "Pupil" },
    { rating: 1400, name: "Specialist" },
    { rating: 1600, name: "Expert" },
    { rating: 1900, name: "Candidate Master" },
    { rating: 2100, name: "Master" },
    { rating: 2300, name: "International Master" },
    { rating: 2400, name: "Grandmaster" },
    { rating: 2600, name: "International Grandmaster" },
    { rating: 3000, name: "Legendary Grandmaster" },
];

const SOLVE_MILESTONES = [50, 100, 250, 500, 1000, 2000];

const TONE_STYLES: Record<string, { node: string; badge: string }> = {
    blue: {
        node: "bg-blue-500/15 border-blue-500/35 text-blue-400",
        badge: "bg-blue-500/10 border-blue-500/20 text-blue-400",
    },
    emerald: {
        node: "bg-emerald-500/15 border-emerald-500/35 text-emerald-400",
        badge: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
    },
    purple: {
        node: "bg-purple-500/15 border-purple-500/35 text-purple-300",
        badge: "bg-purple-500/10 border-purple-500/20 text-purple-300",
    },
    amber: {
        node: "bg-amber-500/15 border-amber-500/35 text-amber-400",
        badge: "bg-amber-500/10 border-amber-500/20 text-amber-400",
    },
    rose: {
        node: "bg-rose-500/15 border-rose-500/35 text-rose-400",
        badge: "bg-rose-500/10 border-rose-500/20 text-rose-400",
    },
    cyan: {
        node: "bg-cyan-500/15 border-cyan-500/35 text-cyan-300",
        badge: "bg-cyan-500/10 border-cyan-500/20 text-cyan-300",
    },
};

export function Timeline({ user, ratingHistory, submissions }: TimelineProps) {
    const { sortedEvents, peakRating, uniqueSolvedCount } = useMemo(() => {
        const events: TimelineEvent[] = [
            {
                id: "joined",
                date: user.registrationTimeSeconds * 1000,
                category: "Account",
                title: "Joined Codeforces",
                desc: "Started competing and tracking submissions on Codeforces.",
                icon: Calendar,
                tone: "blue",
            },
        ];

        // Solve milestones from accepted submissions (chronological)
        const earliestAcByProblem = new Map<string, Submission>();
        submissions.forEach((s) => {
            if (s.verdict !== "OK") return;
            const key = `${s.problem.contestId}-${s.problem.index}`;
            const prev = earliestAcByProblem.get(key);
            if (!prev || s.creationTimeSeconds < prev.creationTimeSeconds) {
                earliestAcByProblem.set(key, s);
            }
        });

        const sortedAc = Array.from(earliestAcByProblem.values()).sort(
            (a, b) => a.creationTimeSeconds - b.creationTimeSeconds,
        );

        if (sortedAc.length > 0) {
            const firstAc = sortedAc[0];
            events.push({
                id: "first-ac",
                date: firstAc.creationTimeSeconds * 1000,
                category: "Solved",
                title: "First Accepted Solution",
                desc: `Solved ${firstAc.problem.index}. ${firstAc.problem.name}.`,
                icon: CheckCircle2,
                tone: "cyan",
                href: firstAc.problem.contestId
                    ? `https://codeforces.com/contest/${firstAc.problem.contestId}/problem/${firstAc.problem.index}`
                    : undefined,
            });

            SOLVE_MILESTONES.forEach((target) => {
                if (sortedAc.length >= target) {
                    const sub = sortedAc[target - 1];
                    events.push({
                        id: `solve-${target}`,
                        date: sub.creationTimeSeconds * 1000,
                        category: "Milestone",
                        title: `${target} Unique Problems Solved`,
                        desc: `Reached ${target} solves with ${sub.problem.index}. ${sub.problem.name}.`,
                        icon: Sparkles,
                        tone: "cyan",
                        href: sub.problem.contestId
                            ? `https://codeforces.com/contest/${sub.problem.contestId}/problem/${sub.problem.index}`
                            : undefined,
                    });
                }
            });
        }

        const sortedRatingHistory = [...ratingHistory].sort(
            (a, b) => a.ratingUpdateTimeSeconds - b.ratingUpdateTimeSeconds,
        );

        let peak = user.maxRating ?? user.rating ?? 0;

        if (sortedRatingHistory.length > 0) {
            const firstContest = sortedRatingHistory[0];
            events.push({
                id: "first-contest",
                date: firstContest.ratingUpdateTimeSeconds * 1000,
                category: "Contest",
                title: "First Rated Contest",
                desc: `Competed in ${firstContest.contestName} (Rank #${firstContest.rank.toLocaleString()}).`,
                icon: Flag,
                tone: "emerald",
                href: `https://codeforces.com/contest/${firstContest.contestId}`,
            });

            let currentThresholdIdx = -1;
            sortedRatingHistory.forEach((change) => {
                while (
                    currentThresholdIdx + 1 < RANK_THRESHOLDS.length &&
                    change.newRating >=
                        RANK_THRESHOLDS[currentThresholdIdx + 1].rating
                ) {
                    currentThresholdIdx += 1;
                    const threshold = RANK_THRESHOLDS[currentThresholdIdx];
                    events.push({
                        id: `rank-${threshold.name}`,
                        date: change.ratingUpdateTimeSeconds * 1000,
                        category: "Promotion",
                        title: `Reached ${threshold.name}`,
                        desc: `Hit ${change.newRating} rating in ${change.contestName}.`,
                        icon: Award,
                        tone: "purple",
                        href: `https://codeforces.com/contest/${change.contestId}`,
                    });
                }
            });

            const peakContest = sortedRatingHistory.reduce((prev, curr) =>
                prev.newRating > curr.newRating ? prev : curr,
            );
            peak = Math.max(peak, peakContest.newRating);
            events.push({
                id: "peak-rating",
                date: peakContest.ratingUpdateTimeSeconds * 1000,
                category: "Peak",
                title: `Lifetime Peak Rating (${peakContest.newRating})`,
                desc: `Achieved in ${peakContest.contestName}.`,
                icon: TrendingUp,
                tone: "amber",
                href: `https://codeforces.com/contest/${peakContest.contestId}`,
            });

            const bestRank = sortedRatingHistory.reduce((prev, curr) => {
                if (prev.rank === 0) return curr;
                if (curr.rank === 0) return prev;
                return prev.rank < curr.rank ? prev : curr;
            });
            if (bestRank.rank > 0) {
                events.push({
                    id: "best-rank",
                    date: bestRank.ratingUpdateTimeSeconds * 1000,
                    category: "Best Rank",
                    title: `Best Rank #${bestRank.rank.toLocaleString()}`,
                    desc: `Finished #${bestRank.rank.toLocaleString()} in ${bestRank.contestName}.`,
                    icon: Milestone,
                    tone: "rose",
                    href: `https://codeforces.com/contest/${bestRank.contestId}`,
                });
            }
        }

        return {
            sortedEvents: events.sort((a, b) => b.date - a.date),
            peakRating: peak,
            uniqueSolvedCount: sortedAc.length,
        };
    }, [user, ratingHistory, submissions]);

    return (
        <div className="space-y-5 md:space-y-6">
            {/* Header Bento */}
            <div className="rounded-3xl border border-white/10 bg-linear-to-br from-brand-primary/10 via-card-app/75 to-brand-secondary/8 backdrop-blur-2xl p-5 sm:p-6 relative overflow-hidden shadow-[0_12px_40px_-18px_rgba(0,0,0,0.65)]">
                <div className="absolute -top-24 -right-24 w-72 h-72 bg-brand-secondary/10 rounded-full blur-3xl pointer-events-none" />
                <div className="relative z-10 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">
                    <div className="min-w-0">
                        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-brand-primary/20 bg-brand-primary/10 mb-3">
                            <Milestone
                                size={11}
                                className="text-brand-primary"
                            />
                            <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-brand-primary font-bold">
                                Journey
                            </span>
                        </div>
                        <h2 className="text-2xl md:text-3xl font-display font-bold text-text-app tracking-tight">
                            Career Timeline
                        </h2>
                        <p className="text-xs sm:text-sm text-muted-app mt-1.5 leading-relaxed max-w-xl">
                            Key milestones from joining Codeforces to rank
                            promotions, solve achievements, and peak ratings.
                        </p>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 shrink-0">
                        <div className="rounded-2xl border border-white/10 bg-white/4 px-3.5 sm:px-4 py-3 text-center sm:text-left">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-app/75">
                                Milestones
                            </p>
                            <p className="mt-1 text-lg font-display font-bold text-text-app kpi-value leading-none">
                                {sortedEvents.length}
                            </p>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/4 px-3.5 sm:px-4 py-3 text-center sm:text-left">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-app/75">
                                Solved
                            </p>
                            <p className="mt-1 text-lg font-display font-bold text-brand-primary kpi-value leading-none">
                                {uniqueSolvedCount}
                            </p>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/4 px-3.5 sm:px-4 py-3 text-center sm:text-left">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-app/75">
                                Peak
                            </p>
                            <p className="mt-1 text-lg font-display font-bold text-brand-secondary kpi-value leading-none">
                                {peakRating || "—"}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Timeline Card */}
            <Card className="p-5 sm:p-7 md:p-8">
                <div className="relative z-10 ml-3 sm:ml-4 pl-6 sm:pl-8 border-l border-white/10 space-y-4 sm:space-y-5">
                    {sortedEvents.map((event, idx) => {
                        const style =
                            TONE_STYLES[event.tone] || TONE_STYLES.blue;
                        const EventIcon = event.icon;

                        return (
                            <motion.div
                                key={event.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                    duration: 0.25,
                                    delay: Math.min(idx * 0.04, 0.35),
                                }}
                                className="relative"
                            >
                                {/* Timeline Node */}
                                <div
                                    className={cn(
                                        "absolute -left-[37px] sm:-left-[47px] top-3 w-7 h-7 sm:w-8 sm:h-8 rounded-full border flex items-center justify-center backdrop-blur-md shadow-[0_0_0_4px_var(--bg-app)]",
                                        style.node,
                                    )}
                                >
                                    <EventIcon size={13} />
                                </div>

                                <div className="rounded-xl border border-white/8 bg-white/3 hover:bg-white/5 hover:border-white/15 transition-colors p-4 sm:p-5 min-w-0">
                                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span
                                                className={cn(
                                                    "text-[10px] font-semibold px-2 py-0.5 rounded-full border",
                                                    style.badge,
                                                )}
                                            >
                                                {event.category}
                                            </span>
                                            <span className="text-[11px] font-mono text-muted-app/80">
                                                {format(
                                                    event.date,
                                                    "MMM d, yyyy",
                                                )}
                                            </span>
                                        </div>

                                        {event.href && (
                                            <a
                                                href={event.href}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-app hover:text-brand-primary transition-colors shrink-0"
                                            >
                                                View
                                                <ExternalLink size={12} />
                                            </a>
                                        )}
                                    </div>

                                    <h4 className="text-sm sm:text-base font-display font-bold text-text-app leading-snug wrap-break-word">
                                        {event.title}
                                    </h4>
                                    <p className="text-xs sm:text-sm text-muted-app mt-1 leading-relaxed wrap-break-word">
                                        {event.desc}
                                    </p>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </Card>
        </div>
    );
}
