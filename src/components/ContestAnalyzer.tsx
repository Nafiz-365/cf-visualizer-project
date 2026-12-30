import React, { useState, useMemo } from "react";
import { Card } from "./ui/Card";
import { RatingChange, Submission, Problem } from "../types";
import { AIContestDebrief } from "./AIContestDebrief";
import {
    Trophy,
    CheckCircle2,
    XCircle,
    Clock,
    ChevronDown,
    ArrowUpRight,
    Award,
    Flame,
    BarChart3,
} from "lucide-react";
import { cn } from "../lib/utils";

interface ContestAnalyzerProps {
    ratingHistory: RatingChange[];
    submissions: Submission[];
    problemset: Problem[];
    userRating: number;
    userHandle: string;
}

function ContestAnalyzerImpl({
    ratingHistory,
    submissions,
    problemset,
    userRating,
    userHandle,
}: ContestAnalyzerProps) {
    const [selectedContestId, setSelectedContestId] = useState<string>("");

    // Pre-select the latest rated contest
    React.useEffect(() => {
        if (ratingHistory.length > 0 && !selectedContestId) {
            setSelectedContestId(
                ratingHistory[ratingHistory.length - 1].contestId.toString(),
            );
        }
    }, [ratingHistory, selectedContestId]);

    const activeContest = useMemo(() => {
        if (!selectedContestId) return null;
        return (
            ratingHistory.find(
                (c) => c.contestId.toString() === selectedContestId,
            ) || null
        );
    }, [selectedContestId, ratingHistory]);

    const contestSubmissions = useMemo(() => {
        if (!selectedContestId) return [];
        return submissions
            .filter(
                (s) =>
                    s.problem.contestId?.toString() === selectedContestId &&
                    (s.author.participantType === "CONTESTANT" ||
                        s.author.participantType === "OUT_OF_COMPETITION" ||
                        s.author.participantType === "VIRTUAL"),
            )
            .sort((a, b) => a.creationTimeSeconds - b.creationTimeSeconds);
    }, [selectedContestId, submissions]);

    const analysis = useMemo(() => {
        if (!activeContest) return null;

        const subs = contestSubmissions;
        const solvedMap = new Map<
            string,
            { time: number; attemptsBefore: number; ok: boolean }
        >();

        subs.forEach((sub) => {
            const index = sub.problem.index;
            if (!solvedMap.has(index)) {
                solvedMap.set(index, { time: 0, attemptsBefore: 0, ok: false });
            }

            const current = solvedMap.get(index)!;
            if (sub.verdict === "OK") {
                if (!current.ok) {
                    current.ok = true;
                    if (
                        sub.relativeTimeSeconds !== undefined &&
                        sub.relativeTimeSeconds >= 0
                    ) {
                        current.time = Math.floor(sub.relativeTimeSeconds / 60);
                    } else {
                        const baseTime =
                            subs[0]?.creationTimeSeconds ||
                            sub.creationTimeSeconds;
                        current.time = Math.round(
                            (sub.creationTimeSeconds - baseTime) / 60,
                        );
                    }
                }
            } else if (!current.ok) {
                current.attemptsBefore++;
            }
        });

        const paceData = Array.from(solvedMap.entries()).map(
            ([index, info]) => ({
                problem: index,
                solveTime: info.ok ? info.time : null,
                attempts: info.attemptsBefore + (info.ok ? 1 : 0),
                solved: info.ok,
            }),
        );

        const solvedIndices = new Set(
            subs.filter((s) => s.verdict === "OK").map((s) => s.problem.index),
        );

        return {
            paceData,
            solvedIndices,
            totalSubmissions: subs.length,
            acceptedCount: solvedIndices.size,
            wrongCount: subs.filter((s) => s.verdict !== "OK").length,
        };
    }, [activeContest, contestSubmissions]);

    const allSolvedProblemsInContest = useMemo(() => {
        const solved = new Set<string>();
        submissions.forEach((s) => {
            if (
                s.verdict === "OK" &&
                s.problem.contestId?.toString() === selectedContestId
            ) {
                solved.add(s.problem.index);
            }
        });
        return solved;
    }, [submissions, selectedContestId]);

    const contestProblemsInProblemset = useMemo(() => {
        if (!selectedContestId) return [];
        return problemset.filter(
            (p) => p.contestId?.toString() === selectedContestId,
        );
    }, [selectedContestId, problemset]);

    const upsolveProblems = useMemo(() => {
        return contestProblemsInProblemset
            .filter((p) => !allSolvedProblemsInContest.has(p.index))
            .sort((a, b) => (a.rating || 0) - (b.rating || 0));
    }, [contestProblemsInProblemset, allSolvedProblemsInContest]);

    if (ratingHistory.length === 0) {
        return (
            <Card className="p-10 sm:p-14 flex flex-col items-center justify-center text-center">
                <div className="relative z-10 flex flex-col items-center">
                    <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-4">
                        <Trophy size={24} className="text-muted-app/60" />
                    </div>
                    <h3 className="text-lg font-display font-bold text-text-app mb-1.5">
                        No rated contests yet
                    </h3>
                    <p className="text-sm text-muted-app max-w-sm leading-relaxed">
                        This profile hasn&apos;t competed in any rated
                        Codeforces rounds yet.
                    </p>
                </div>
            </Card>
        );
    }

    const delta = activeContest
        ? activeContest.newRating - activeContest.oldRating
        : 0;
    const deltaLabel = delta > 0 ? `+${delta}` : `${delta}`;
    const deltaColor =
        delta > 0
            ? "text-emerald-400"
            : delta < 0
              ? "text-rose-400"
              : "text-muted-app";
    const shiftStatus =
        delta > 0 ? "Gained" : delta < 0 ? "Dropped" : "Unchanged";

    return (
        <div className="space-y-5 md:space-y-6">
            {/* Header Bento + Contest Picker */}
            <div className="rounded-3xl border border-white/10 bg-linear-to-br from-brand-primary/10 via-card-app/75 to-brand-secondary/8 backdrop-blur-2xl p-5 sm:p-6 relative overflow-hidden shadow-[0_12px_40px_-18px_rgba(0,0,0,0.65)]">
                <div className="absolute -top-24 -right-24 w-72 h-72 bg-brand-primary/10 rounded-full blur-3xl pointer-events-none" />
                <div className="relative z-10 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">
                    <div className="min-w-0">
                        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-brand-primary/20 bg-brand-primary/10 mb-3">
                            <Trophy size={11} className="text-brand-primary" />
                            <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-brand-primary font-bold">
                                Contest Analyzer
                            </span>
                        </div>
                        <h2 className="text-2xl md:text-3xl font-display font-bold text-text-app tracking-tight">
                            Round Breakdown
                        </h2>
                        <p className="text-xs sm:text-sm text-muted-app mt-1.5 leading-relaxed max-w-xl">
                            Pick any rated contest to inspect solve timing,
                            submission history, AI debrief, and upsolve picks.
                        </p>
                    </div>

                    <div className="relative shrink-0 w-full xl:w-96">
                        <select
                            aria-label="Select contest"
                            value={selectedContestId}
                            onChange={(e) =>
                                setSelectedContestId(e.target.value)
                            }
                            className="w-full bg-white/5 border border-white/10 hover:border-white/20 focus:border-brand-primary/50 rounded-xl py-3 pl-4 pr-10 outline-none text-xs sm:text-sm font-medium text-text-app appearance-none transition-colors cursor-pointer"
                        >
                            {ratingHistory
                                .slice()
                                .reverse()
                                .map((c) => (
                                    <option
                                        key={c.contestId}
                                        value={c.contestId}
                                        className="bg-bg-app text-text-app"
                                    >
                                        #{c.contestId} —{" "}
                                        {c.contestName.length > 44
                                            ? `${c.contestName.slice(0, 44)}…`
                                            : c.contestName}
                                    </option>
                                ))}
                        </select>
                        <ChevronDown
                            size={16}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-muted-app"
                        />
                    </div>
                </div>
            </div>

            {activeContest && (
                <div className="space-y-5 md:space-y-6">
                    {/* Row 1: Contest Info + AI Contest Debrief */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-6 items-stretch">
                        <div className="lg:col-span-4 min-w-0 flex">
                            <Card className="p-5 sm:p-6 w-full flex flex-col justify-between gap-5">
                                <div className="relative z-10 space-y-4">
                                    <div>
                                        <span className="text-[10px] font-mono font-bold text-brand-primary uppercase tracking-[0.16em]">
                                            Contest #{activeContest.contestId}
                                        </span>
                                        <h3 className="text-base sm:text-lg font-display font-bold text-text-app leading-snug mt-1 wrap-break-word">
                                            {activeContest.contestName}
                                        </h3>
                                    </div>

                                    <div className="space-y-3 pt-4 border-t border-white/8">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-xs text-muted-app">
                                                Rank
                                            </span>
                                            <span className="text-sm font-mono font-bold text-text-app kpi-value">
                                                #{activeContest.rank.toLocaleString()}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-xs text-muted-app">
                                                Rating Change
                                            </span>
                                            <span
                                                className={cn(
                                                    "text-sm font-mono font-bold kpi-value",
                                                    deltaColor,
                                                )}
                                            >
                                                {deltaLabel}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-xs text-muted-app">
                                                Before → After
                                            </span>
                                            <span className="text-xs font-mono font-semibold text-text-app kpi-value">
                                                {activeContest.oldRating} →{" "}
                                                {activeContest.newRating}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="relative z-10 pt-4 border-t border-white/8 space-y-3">
                                    <div className="flex items-center gap-2">
                                        <Flame
                                            size={14}
                                            className="text-brand-secondary"
                                        />
                                        <h4 className="text-[10px] uppercase tracking-[0.16em] font-bold text-muted-app">
                                            Round Stats
                                        </h4>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="p-3.5 rounded-xl bg-white/3 border border-white/8">
                                            <p className="text-[10px] uppercase tracking-wider text-muted-app/75 font-semibold">
                                                Solved
                                            </p>
                                            <p className="text-xl font-display font-bold text-emerald-400 mt-1 kpi-value">
                                                {analysis?.acceptedCount ?? 0}
                                            </p>
                                        </div>
                                        <div className="p-3.5 rounded-xl bg-white/3 border border-white/8">
                                            <p className="text-[10px] uppercase tracking-wider text-muted-app/75 font-semibold">
                                                Submissions
                                            </p>
                                            <p className="text-xl font-display font-bold text-text-app mt-1 kpi-value">
                                                {analysis?.totalSubmissions ?? 0}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        </div>

                        <div className="lg:col-span-8 min-w-0 flex">
                            <Card className="p-5 sm:p-6 w-full flex flex-col justify-between">
                                <div className="relative z-10 h-full">
                                    <AIContestDebrief
                                        ratingHistory={ratingHistory}
                                        currentRating={userRating}
                                        handle={userHandle}
                                        selectedContestId={selectedContestId}
                                        contestSubmissions={contestSubmissions}
                                    />
                                </div>
                            </Card>
                        </div>
                    </div>

                    {/* Row 2: Round Summary KPIs */}
                    <Card className="p-5 sm:p-6">
                        <div className="relative z-10 space-y-4">
                            <div className="flex items-center gap-2.5 pb-3 border-b border-white/8">
                                <div className="w-8 h-8 rounded-lg bg-brand-secondary/10 border border-brand-secondary/20 flex items-center justify-center text-brand-secondary shrink-0">
                                    <BarChart3 size={15} />
                                </div>
                                <h3 className="text-sm font-display font-bold text-text-app">
                                    Round Summary
                                </h3>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                                <div className="p-4 rounded-xl bg-white/3 border border-white/8 space-y-1">
                                    <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-app/75">
                                        Final Standing
                                    </p>
                                    <p className="text-2xl font-display font-bold text-text-app kpi-value">
                                        #{activeContest.rank.toLocaleString()}
                                    </p>
                                    <p className="text-[11px] text-muted-app/75">
                                        Official Codeforces final rank
                                    </p>
                                </div>

                                <div className="p-4 rounded-xl bg-white/3 border border-white/8 space-y-1">
                                    <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-app/75">
                                        Rating Outcome
                                    </p>
                                    <p
                                        className={cn(
                                            "text-2xl font-display font-bold",
                                            deltaColor,
                                        )}
                                    >
                                        {shiftStatus}
                                    </p>
                                    <p className="text-[11px] text-muted-app/75 kpi-value">
                                        Changed by {deltaLabel} points from{" "}
                                        {activeContest.oldRating}
                                    </p>
                                </div>

                                <div className="p-4 rounded-xl bg-white/3 border border-white/8 space-y-1">
                                    <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-app/75">
                                        Rating Swing
                                    </p>
                                    <p className="text-2xl font-display font-bold text-brand-secondary kpi-value">
                                        {Math.abs(delta)} RP
                                    </p>
                                    <p className="text-[11px] text-muted-app/75">
                                        Absolute rating movement in this round
                                    </p>
                                </div>
                            </div>
                        </div>
                    </Card>

                    {/* Row 3: Solve Timeline & Submissions */}
                    <Card className="p-5 sm:p-6">
                        <div className="relative z-10 space-y-5">
                            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/8">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 rounded-lg bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center text-brand-primary shrink-0">
                                        <Clock size={15} />
                                    </div>
                                    <h3 className="text-sm font-display font-bold text-text-app">
                                        Solve Timeline
                                    </h3>
                                </div>
                                <span className="text-[10px] font-mono font-semibold text-muted-app bg-white/5 border border-white/10 px-2.5 py-0.5 rounded-full">
                                    Minutes into contest
                                </span>
                            </div>

                            {contestSubmissions.length > 0 ? (
                                <div className="space-y-5">
                                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                                        {analysis?.paceData.map((item) => (
                                            <div
                                                key={item.problem}
                                                className={cn(
                                                    "p-3.5 rounded-xl border transition-colors flex flex-col justify-between gap-3",
                                                    item.solved
                                                        ? "bg-emerald-500/5 border-emerald-500/20"
                                                        : "bg-rose-500/5 border-rose-500/20",
                                                )}
                                            >
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="text-xs font-mono font-bold text-text-app bg-white/6 border border-white/10 px-2 py-0.5 rounded-md">
                                                        {item.problem}
                                                    </span>
                                                    {item.solved ? (
                                                        <CheckCircle2
                                                            size={14}
                                                            className="text-emerald-400 shrink-0"
                                                        />
                                                    ) : (
                                                        <XCircle
                                                            size={14}
                                                            className="text-rose-400 shrink-0"
                                                        />
                                                    )}
                                                </div>

                                                <div>
                                                    {item.solved ? (
                                                        <>
                                                            <p className="text-[10px] text-muted-app/75">
                                                                Solved at
                                                            </p>
                                                            <p className="text-lg font-display font-bold text-emerald-400 kpi-value leading-tight">
                                                                {item.solveTime}m
                                                            </p>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <p className="text-[10px] text-muted-app/75">
                                                                Status
                                                            </p>
                                                            <p className="text-sm font-semibold text-rose-400 leading-tight">
                                                                Unsolved
                                                            </p>
                                                        </>
                                                    )}
                                                    <p className="text-[11px] text-muted-app mt-1 kpi-value">
                                                        {item.attempts}{" "}
                                                        {item.attempts === 1
                                                            ? "try"
                                                            : "tries"}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Submissions list */}
                                    <div className="space-y-2.5 pt-4 border-t border-white/8">
                                        <p className="text-[10px] uppercase tracking-[0.16em] font-bold text-muted-app/75">
                                            Submissions
                                        </p>
                                        <div className="max-h-64 overflow-y-auto custom-scrollbar space-y-2 pr-1">
                                            {contestSubmissions.map(
                                                (sub, i) => (
                                                    <div
                                                        key={sub.id}
                                                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-white/3 border border-white/8 hover:bg-white/5 transition-colors"
                                                    >
                                                        <div className="flex items-center gap-3 min-w-0">
                                                            <span className="text-[11px] font-mono text-muted-app/55 shrink-0 kpi-value">
                                                                #{i + 1}
                                                            </span>
                                                            <div className="min-w-0">
                                                                <p className="text-xs sm:text-[13px] font-semibold text-text-app truncate">
                                                                    {sub.problem.index}.{" "}
                                                                    {sub.problem.name}
                                                                </p>
                                                                <p className="text-[11px] font-mono text-muted-app/75 truncate">
                                                                    {sub.programmingLanguage}{" "}
                                                                    ·{" "}
                                                                    {sub.timeConsumedMillis}
                                                                    ms
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <span
                                                            className={cn(
                                                                "self-start sm:self-auto inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[10px] font-semibold shrink-0",
                                                                sub.verdict ===
                                                                    "OK"
                                                                    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                                                                    : "bg-rose-500/10 border-rose-500/20 text-rose-400",
                                                            )}
                                                        >
                                                            <span
                                                                className={cn(
                                                                    "w-1.5 h-1.5 rounded-full",
                                                                    sub.verdict ===
                                                                        "OK"
                                                                        ? "bg-emerald-400"
                                                                        : "bg-rose-400",
                                                                )}
                                                            />
                                                            {sub.verdict === "OK"
                                                                ? "Accepted"
                                                                : sub.verdict.replace(
                                                                      /_/g,
                                                                      " ",
                                                                  )}
                                                        </span>
                                                    </div>
                                                ),
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="rounded-2xl border border-dashed border-white/10 bg-white/2 py-12 px-4 text-center">
                                    <Clock
                                        size={24}
                                        className="mx-auto mb-2 text-muted-app/45"
                                    />
                                    <p className="text-sm font-medium text-text-app">
                                        No recorded submissions for this round
                                    </p>
                                    <p className="text-xs text-muted-app/75 mt-1">
                                        Codeforces may not include older
                                        submissions in the current fetch window.
                                    </p>
                                </div>
                            )}
                        </div>
                    </Card>

                    {/* Row 4: Problems to Upsolve */}
                    <Card className="p-5 sm:p-6">
                        <div className="relative z-10 space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/8">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 rounded-lg bg-brand-secondary/10 border border-brand-secondary/20 flex items-center justify-center text-brand-secondary shrink-0">
                                        <Award size={15} />
                                    </div>
                                    <h3 className="text-sm font-display font-bold text-text-app">
                                        Problems to Upsolve
                                    </h3>
                                </div>
                                {upsolveProblems.length > 0 && (
                                    <span className="text-[10px] font-mono font-semibold text-muted-app bg-white/5 border border-white/10 px-2.5 py-0.5 rounded-full kpi-value">
                                        {upsolveProblems.length} left
                                    </span>
                                )}
                            </div>

                            {contestProblemsInProblemset.length === 0 ? (
                                <div className="rounded-2xl border border-dashed border-white/10 bg-white/2 py-10 px-4 text-center">
                                    <p className="text-xs font-medium text-muted-app">
                                        Problem list is still loading or
                                        unavailable for this round.
                                    </p>
                                </div>
                            ) : upsolveProblems.length > 0 ? (
                                <div className="space-y-4">
                                    <p className="text-xs text-muted-app max-w-2xl leading-relaxed">
                                        Problems from this round you
                                        haven&apos;t solved yet — ranked easiest
                                        to hardest.
                                    </p>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                        {upsolveProblems.slice(0, 6).map((p) => (
                                            <a
                                                key={p.index}
                                                href={`https://codeforces.com/contest/${p.contestId}/problem/${p.index}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="block group min-w-0"
                                            >
                                                <div className="p-4 rounded-xl bg-white/3 border border-white/8 hover:border-brand-secondary/35 hover:bg-white/6 transition-all duration-200 flex flex-col justify-between h-full gap-3">
                                                    <div className="space-y-1.5 min-w-0">
                                                        <div className="flex items-center justify-between gap-2">
                                                            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-brand-secondary/10 border border-brand-secondary/20 text-[10px] font-mono font-semibold text-brand-secondary kpi-value">
                                                                {p.rating
                                                                    ? p.rating
                                                                    : "Unrated"}
                                                            </span>
                                                            <ArrowUpRight
                                                                size={13}
                                                                className="text-muted-app/50 group-hover:text-brand-secondary transition-colors shrink-0"
                                                            />
                                                        </div>
                                                        <h4 className="text-[13px] font-semibold text-text-app group-hover:text-brand-secondary transition-colors wrap-break-word whitespace-normal leading-snug">
                                                            {p.index}. {p.name}
                                                        </h4>
                                                    </div>

                                                    {p.tags.length > 0 && (
                                                        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/6">
                                                            {p.tags
                                                                .slice(0, 2)
                                                                .map((tag) => (
                                                                    <span
                                                                        key={tag}
                                                                        className="text-[10px] bg-white/5 border border-white/8 text-muted-app/85 px-2 py-0.5 rounded-md font-medium"
                                                                    >
                                                                        {tag}
                                                                    </span>
                                                                ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <div className="rounded-2xl border border-dashed border-emerald-500/25 bg-emerald-500/5 py-10 px-4 text-center">
                                    <CheckCircle2
                                        size={28}
                                        className="mx-auto mb-2 text-emerald-400"
                                    />
                                    <p className="text-sm font-semibold text-text-app">
                                        Every problem solved!
                                    </p>
                                    <p className="text-xs text-muted-app mt-1">
                                        You cleared all problems in this
                                        contest.
                                    </p>
                                </div>
                            )}
                        </div>
                    </Card>
                </div>
            )}
        </div>
    );
}

export const ContestAnalyzer = React.memo(ContestAnalyzerImpl);
