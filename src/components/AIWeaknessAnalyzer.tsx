import React, { useState, useMemo } from "react";
import { Submission } from "../types";
import { Button } from "./ui/Button";
import {
    AlertTriangle,
    Loader2,
    Sparkles,
    TrendingDown,
    XCircle,
} from "lucide-react";
import { GeminiService } from "../services/geminiService";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../lib/utils";

interface WeaknessEntry {
    tag: string;
    attempts: number;
    solved: number;
    solveRate: number;
    advice: string;
}

interface AIWeaknessAnalyzerProps {
    submissions: Submission[];
    analytics: any;
    currentRating: number;
}

function computeTagStats(
    submissions: Submission[],
): { tag: string; attempts: number; solved: number; solveRate: number }[] {
    const tagMap: Record<string, { attempts: number; solved: number }> = {};

    submissions.forEach((s) => {
        s.problem.tags.forEach((tag) => {
            if (!tagMap[tag]) tagMap[tag] = { attempts: 0, solved: 0 };
            tagMap[tag].attempts++;
            if (s.verdict === "OK") tagMap[tag].solved++;
        });
    });

    return Object.entries(tagMap)
        .map(([tag, stats]) => ({
            tag,
            attempts: stats.attempts,
            solved: stats.solved,
            solveRate:
                stats.attempts > 0
                    ? Math.round((stats.solved / stats.attempts) * 100)
                    : 0,
        }))
        .filter((t) => t.attempts >= 3) // Only meaningful tags
        .sort((a, b) => a.solveRate - b.solveRate) // Worst first
        .slice(0, 5);
}

function generateFallbackAdvice(
    tag: string,
    solveRate: number,
    currentRating: number,
): string {
    const low = Math.max(800, currentRating - 200);
    const high = currentRating + 100;
    if (solveRate < 30) {
        return `Your ${tag} solve rate is critically low. Start with fundamentals — solve 5 problems rated ${low}–${low + 200} in this tag before attempting anything harder.`;
    }
    if (solveRate < 60) {
        return `You're inconsistent with ${tag}. Practice 3–4 problems rated ${low}–${high} in focused sessions. Review editorial solutions after every failed attempt.`;
    }
    return `${tag} is a minor weakness. Solving 2–3 targeted problems rated ${high}–${high + 200} will solidify your understanding.`;
}

function AIWeaknessAnalyzerImpl({
    submissions,
    analytics,
    currentRating,
}: AIWeaknessAnalyzerProps) {
    const [loading, setLoading] = useState(false);
    const [weaknesses, setWeaknesses] = useState<WeaknessEntry[] | null>(null);
    const [error, setError] = useState<string | null>(null);

    const tagStats = useMemo(() => computeTagStats(submissions), [submissions]);

    const analyze = async () => {
        setLoading(true);
        setError(null);

        const topWeak = tagStats.slice(0, 5);
        const prompt = `
You are a competitive programming coach. A Codeforces user (rating: ${currentRating}) has these weak topics based on solve rates:

${topWeak.map((t) => `- ${t.tag}: ${t.solved}/${t.attempts} solved (${t.solveRate}% rate)`).join("\n")}

For each topic, provide ONE specific, actionable sentence of advice (max 20 words). Return ONLY a JSON array of objects with:
- "tag": the topic name (exact match from input)
- "advice": your specific coaching advice string
`;

        try {
            const result = await GeminiService.customPrompt(prompt);
            const merged: WeaknessEntry[] = topWeak.map((t) => {
                const ai = Array.isArray(result)
                    ? result.find(
                          (r: any) =>
                              r.tag?.toLowerCase() === t.tag.toLowerCase(),
                      )
                    : null;
                return {
                    ...t,
                    advice:
                        ai?.advice ||
                        generateFallbackAdvice(
                            t.tag,
                            t.solveRate,
                            currentRating,
                        ),
                };
            });
            setWeaknesses(merged);
        } catch {
            // Full fallback
            setWeaknesses(
                topWeak.map((t) => ({
                    ...t,
                    advice: generateFallbackAdvice(
                        t.tag,
                        t.solveRate,
                        currentRating,
                    ),
                })),
            );
        } finally {
            setLoading(false);
        }
    };

    const getSolveRateColor = (rate: number) => {
        if (rate < 30) return "text-red-400";
        if (rate < 60) return "text-orange-400";
        return "text-yellow-400";
    };

    const getSolveRateBg = (rate: number) => {
        if (rate < 30) return "bg-red-500/10 border-red-500/20";
        if (rate < 60) return "bg-orange-500/10 border-orange-500/20";
        return "bg-yellow-500/10 border-yellow-500/20";
    };

    if (tagStats.length === 0) {
        return (
            <div className="rounded-2xl border border-dashed border-white/10 bg-white/2 py-10 px-4 text-center">
                <AlertTriangle
                    size={22}
                    className="mx-auto text-muted-app/45 mb-2"
                />
                <p className="text-sm font-medium text-text-app">
                    Not enough submission data yet
                </p>
                <p className="text-xs text-muted-app/75 mt-1">
                    Solve or attempt at least 3 problems in a tag to see
                    weakness diagnostics.
                </p>
            </div>
        );
    }

    return (
        <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <div className="flex items-center gap-2">
                    <TrendingDown size={15} className="text-rose-400" />
                    <p className="text-xs font-bold text-text-app">
                        Lowest Solve-Rate Topics
                    </p>
                </div>
                {weaknesses && (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setWeaknesses(null)}
                        className="text-xs rounded-xl h-8 px-3"
                    >
                        Reset
                    </Button>
                )}
            </div>

            <AnimatePresence mode="wait">
                {!weaknesses && !loading && (
                    <motion.div
                        key="empty"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="rounded-2xl border border-dashed border-white/10 bg-white/2 flex flex-col items-center justify-center py-10 px-4 text-center"
                    >
                        <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mb-4">
                            <AlertTriangle
                                size={20}
                                className="text-rose-400"
                            />
                        </div>
                        <p className="text-sm font-semibold text-text-app mb-1">
                            Spot where you lose points
                        </p>
                        <p className="text-xs text-muted-app max-w-sm leading-relaxed mb-4">
                            Analyze your weakest tags and get one concrete next
                            step for each.
                        </p>
                        <div className="mb-5 flex flex-wrap gap-1.5 justify-center max-w-md">
                            {tagStats.slice(0, 5).map((t) => (
                                <span
                                    key={t.tag}
                                    className="text-[11px] bg-white/5 border border-white/10 rounded-md px-2 py-0.5 text-muted-app kpi-value"
                                >
                                    {t.tag} · {t.solveRate}%
                                </span>
                            ))}
                        </div>
                        <Button
                            variant="primary"
                            size="sm"
                            onClick={analyze}
                            disabled={loading}
                            className="rounded-xl text-xs font-semibold gap-2 h-10 px-5"
                        >
                            <Sparkles size={14} />
                            Scan Weak Topics
                        </Button>
                    </motion.div>
                )}

                {loading && (
                    <motion.div
                        key="loading"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="py-12 flex flex-col items-center justify-center gap-3 text-muted-app"
                    >
                        <Loader2 size={22} className="animate-spin text-brand-primary" />
                        <p className="text-xs">Analyzing your tag history…</p>
                    </motion.div>
                )}

                {weaknesses && !loading && (
                    <motion.div
                        key="results"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="grid grid-cols-1 md:grid-cols-2 gap-3"
                    >
                        {weaknesses.map((w, i) => (
                            <motion.div
                                key={w.tag}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.05 }}
                                className={cn(
                                    "rounded-xl p-4 border min-w-0",
                                    getSolveRateBg(w.solveRate),
                                )}
                            >
                                <div className="flex items-center justify-between gap-2 mb-2">
                                    <span className="text-xs sm:text-sm font-semibold text-text-app capitalize truncate">
                                        {w.tag}
                                    </span>
                                    <div className="flex items-center gap-2 shrink-0 kpi-value">
                                        <span className="text-[11px] font-mono text-muted-app">
                                            {w.solved}/{w.attempts}
                                        </span>
                                        <span
                                            className={cn(
                                                "text-xs font-mono font-bold",
                                                getSolveRateColor(w.solveRate),
                                            )}
                                        >
                                            {w.solveRate}%
                                        </span>
                                    </div>
                                </div>
                                <div className="h-1.5 bg-white/8 rounded-full mb-2.5 overflow-hidden">
                                    <div
                                        className={cn(
                                            "h-full rounded-full transition-all",
                                            w.solveRate < 30
                                                ? "bg-red-400"
                                                : w.solveRate < 60
                                                  ? "bg-orange-400"
                                                  : "bg-yellow-400",
                                        )}
                                        style={{ width: `${w.solveRate}%` }}
                                    />
                                </div>
                                <p className="text-xs text-muted-app leading-relaxed">
                                    {w.advice}
                                </p>
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export const AIWeaknessAnalyzer = React.memo(AIWeaknessAnalyzerImpl);
