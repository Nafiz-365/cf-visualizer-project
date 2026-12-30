import React, { useState } from "react";
import { User, Submission } from "../types";
import { Card } from "./ui/Card";
import { Button } from "./ui/Button";
import {
    Map,
    ChevronRight,
    Lock,
    Loader2,
    Sparkles,
    XCircle,
} from "lucide-react";
import { GeminiService } from "../services/geminiService";
import { motion, AnimatePresence } from "motion/react";

interface RoadmapStep {
    title: string;
    topic: string;
    reason: string;
    difficulty: string;
}

interface AIRoadmapProps {
    user: User;
    submissions: Submission[];
    analytics: any;
}

function AIRoadmapImpl({ user, submissions, analytics }: AIRoadmapProps) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [roadmap, setRoadmap] = useState<RoadmapStep[] | null>(null);
    const [usingFallback, setUsingFallback] = useState(false);

    const generateRoadmap = async () => {
        setLoading(true);
        setError(null);
        setUsingFallback(false);
        try {
            const prompt = `
        Create a 4-step competitive programming roadmap for user ${user.handle} who is currently ranked ${user.rank} with ${user.rating} rating.
        Their strongest field is ${analytics.bestTag} and they have solved ${analytics.totalSolved} problems.
        
        Focus on bridging the gap to the next tier.
        Return ONLY a JSON array of 4 objects with:
        - "title": Phase name (e.g., "Mastering Dynamic Programming")
        - "topic": Main tag/topic name
        - "reason": Why this is important for them right now based on stats.
        - "difficulty": Codeforces rating range for problems (e.g., "1400-1600")
      `;

            const insights = await GeminiService.customPrompt(prompt);
            if (!insights || insights.length === 0) {
                throw new Error("QUOTA_EXCEEDED"); // Trigger fallback if AI returns nothing
            }
            setRoadmap(insights);
        } catch (err: any) {
            if (err.message === "QUOTA_EXCEEDED") {
                setUsingFallback(true);
                const r = user.rating || 800;
                setRoadmap([
                    {
                        title: "Foundational Mastery",
                        topic: analytics.bestTag,
                        reason: `Consolidate your strength in ${analytics.bestTag} by solving 10 more problems in the ${r}-${r + 200} range.`,
                        difficulty: `${r}-${r + 200}`,
                    },
                    {
                        title: "Technical Breach",
                        topic: "implementation",
                        reason: "Focus on implementation speed to ensure you can clear early problems within the first 15 minutes of a contest.",
                        difficulty: `${Math.max(r - 200, 800)}-${r}`,
                    },
                    {
                        title: "Cognitive Expansion",
                        topic: "math",
                        reason: "Mathematical foundations are critical. Master combinatorics and number theory to solve B/C level problems.",
                        difficulty: `${r}-${r + 200}`,
                    },
                    {
                        title: "Next Level Tactics",
                        topic: "dp",
                        reason: "To break into the next rank, mastering Dynamic Programming is essential for higher level problem solving.",
                        difficulty: `${r + 100}-${r + 400}`,
                    },
                ]);
            } else {
                console.error("Roadmap generation failed:", err);
                setError(
                    "AI Coach is temporarily offline. Please try again later.",
                );
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <p className="text-xs text-muted-app">
                    {usingFallback
                        ? "Fallback plan shown (AI service unavailable)"
                        : `Personalized path toward ${user.maxRank || "next rank"}`}
                </p>
                {roadmap && (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setRoadmap(null)}
                        className="text-xs rounded-xl h-8 px-3"
                    >
                        Reset
                    </Button>
                )}
            </div>

            <AnimatePresence mode="wait">
                {error && !roadmap && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="rounded-2xl border border-rose-500/20 bg-rose-500/5 flex flex-col items-center justify-center py-10 px-4 text-center"
                    >
                        <XCircle size={24} className="text-rose-400 mb-3" />
                        <p className="text-xs sm:text-sm text-muted-app mb-4">
                            {error}
                        </p>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={generateRoadmap}
                            className="text-xs rounded-xl h-9 px-4"
                        >
                            Try Again
                        </Button>
                    </motion.div>
                )}
                {!roadmap && !error && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="rounded-2xl border border-dashed border-white/10 bg-white/2 flex flex-col items-center justify-center py-12 px-4 text-center"
                    >
                        <div className="w-12 h-12 rounded-2xl bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center mb-4">
                            <Sparkles size={20} className="text-brand-primary" />
                        </div>
                        <p className="text-sm font-semibold text-text-app mb-1">
                            Ready to build your roadmap
                        </p>
                        <p className="text-xs text-muted-app max-w-sm leading-relaxed mb-5">
                            Generate a 4-phase training plan tailored to your
                            rating, strongest tag, and solved count.
                        </p>
                        <Button
                            variant="primary"
                            size="sm"
                            onClick={generateRoadmap}
                            disabled={loading}
                            className="rounded-xl text-xs font-semibold gap-2 h-10 px-5"
                        >
                            {loading ? (
                                <Loader2 size={14} className="animate-spin" />
                            ) : (
                                <Sparkles size={14} />
                            )}
                            {loading ? "Generating…" : "Generate Roadmap"}
                        </Button>
                    </motion.div>
                )}
                {roadmap && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-4"
                    >
                        {roadmap.map((step, i) => (
                            <div key={i} className="flex gap-3.5 group">
                                <div className="flex flex-col items-center shrink-0">
                                    <div className="w-8 h-8 rounded-full bg-brand-secondary/12 border border-brand-secondary/25 flex items-center justify-center text-xs font-mono font-bold text-brand-secondary">
                                        {i + 1}
                                    </div>
                                    {i !== roadmap.length - 1 && (
                                        <div className="w-px flex-1 bg-white/10 my-1.5" />
                                    )}
                                </div>
                                <div className="pb-4 flex-1 min-w-0">
                                    <div className="rounded-xl border border-white/8 bg-white/3 p-4 hover:border-brand-secondary/30 transition-colors">
                                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                                            <h4 className="text-sm font-semibold text-text-app">
                                                {step.title}
                                            </h4>
                                            <span className="text-[10px] font-mono font-semibold text-brand-secondary bg-brand-secondary/10 border border-brand-secondary/20 px-2 py-0.5 rounded-md kpi-value">
                                                {step.difficulty}
                                            </span>
                                        </div>
                                        {step.topic && (
                                            <span className="inline-block text-[10px] font-medium text-muted-app bg-white/5 border border-white/8 px-2 py-0.5 rounded-md mb-2 capitalize">
                                                {step.topic}
                                            </span>
                                        )}
                                        <p className="text-xs text-muted-app leading-relaxed">
                                            {step.reason}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export const AIRoadmap = React.memo(AIRoadmapImpl);
