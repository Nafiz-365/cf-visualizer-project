import React, { useMemo, useState, useEffect } from "react";
import { Problem, Submission } from "../types";
import { Card } from "./ui/Card";
import { ExternalLink, Target, Sparkles, Bookmark } from "lucide-react";
import { cn } from "../lib/utils";
import { BookmarkNoteModal } from "./BookmarkNoteModal";

interface RecommendationsProps {
    submissions: Submission[];
    problemset: Problem[];
    currentRating: number;
}

function RecommendationsImpl({
    submissions,
    problemset,
    currentRating,
}: RecommendationsProps) {
    const [bookmarked, setBookmarked] = useState<Set<string>>(new Set());
    const [activeBookmark, setActiveBookmark] = useState<{
        id: string;
        name: string;
    } | null>(null);

    useEffect(() => {
        fetch("/api/bookmarks")
            .then((r) => r.json())
            .then((data) => {
                if (data.success) {
                    const ids = new Set<string>(
                        data.bookmarks.map((b: any) => b.problem_id),
                    );
                    setBookmarked(ids);
                }
            })
            .catch(console.error);
    }, []);

    const handleBookmark = async (e: React.MouseEvent, problem: any) => {
        e.preventDefault();
        e.stopPropagation();
        try {
            await fetch("/api/bookmarks", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    problemId: `${problem.contestId}${problem.index}`,
                    problemName: problem.name,
                }),
            });
            setBookmarked((prev) =>
                new Set(prev).add(`${problem.contestId}${problem.index}`),
            );
            setActiveBookmark({
                id: `${problem.contestId}${problem.index}`,
                name: problem.name,
            });
            window.dispatchEvent(new Event("bookmarksUpdated"));
        } catch (e) {
            console.error(e);
        }
    };

    const handleSaveNote = async (note: string) => {
        if (!activeBookmark) return;
        try {
            await fetch("/api/notes", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    problemId: activeBookmark.id,
                    note: note,
                }),
            });
            window.dispatchEvent(new Event("bookmarksUpdated"));
        } catch (e) {
            console.error(e);
        }
        setActiveBookmark(null);
    };

    const handleSkipNote = () => {
        setActiveBookmark(null);
    };

    const suggestedProblems = useMemo(() => {
        if (!problemset.length || !submissions.length) return [];

        const solvedIds = new Set(
            submissions
                .filter((s) => s.verdict === "OK")
                .map((s) => `${s.problem.contestId}-${s.problem.index}`),
        );

        const targetMid = (currentRating || 800) + 200;
        const targetMin = Math.max((currentRating || 800) - 100, 800);
        const targetMax = (currentRating || 800) + 400;

        return problemset
            .filter((p) => !solvedIds.has(`${p.contestId}-${p.index}`))
            .filter(
                (p) =>
                    p.rating && p.rating >= targetMin && p.rating <= targetMax,
            )
            .map((p) => ({
                ...p,
                priorityScore:
                    Math.abs((p.rating || 800) - targetMid) +
                    (p.tags.includes("dp") ? -30 : 0),
            }))
            .sort((a, b) => a.priorityScore - b.priorityScore)
            .slice(0, 5);
    }, [submissions, problemset, currentRating]);

    if (!suggestedProblems.length) {
        return (
            <div className="relative z-10 space-y-4">
                <div className="flex items-center gap-2">
                    <Target size={16} className="text-brand-secondary" />
                    <h3 className="text-xs font-bold text-text-app uppercase tracking-[0.16em]">
                        Recommended Problems
                    </h3>
                </div>
                <div className="rounded-2xl border border-dashed border-white/10 bg-white/2 px-4 py-10 text-center">
                    <Sparkles
                        size={18}
                        className="mx-auto text-muted-app/50 mb-2"
                    />
                    <p className="text-xs font-medium text-muted-app">
                        No recommendations available right now
                    </p>
                    <p className="text-[11px] text-muted-app/65 mt-1">
                        Problemset data may still be loading from Codeforces.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="relative z-10 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/8">
                <div className="flex items-center gap-2">
                    <Target size={16} className="text-brand-secondary" />
                    <h3 className="text-xs font-bold text-text-app uppercase tracking-[0.16em]">
                        Recommended Problems
                    </h3>
                </div>
                <span className="rounded-full bg-brand-secondary/10 border border-brand-secondary/20 px-2.5 py-0.5 text-[10px] font-semibold text-brand-secondary">
                    Top picks
                </span>
            </div>

            <div className="space-y-2.5">
                {suggestedProblems.map((p, i) => (
                    <a
                        key={`${p.contestId}-${p.index}`}
                        href={`https://codeforces.com/contest/${p.contestId}/problem/${p.index}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block group"
                    >
                        <div className="p-3.5 rounded-xl border border-white/8 bg-white/3 transition-all duration-200 hover:bg-white/6 hover:border-brand-secondary/35">
                            <div className="flex items-center justify-between gap-2 mb-1.5">
                                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-brand-secondary/10 border border-brand-secondary/20 text-[10px] font-mono font-semibold text-brand-secondary kpi-value">
                                    {p.rating}
                                </span>
                                <span className="text-[10px] font-medium text-muted-app/75">
                                    {i === 0
                                        ? "Best match"
                                        : i === 1
                                          ? "Next up"
                                          : "Good practice"}
                                </span>
                            </div>
                            <h4 className="text-[13px] font-semibold text-text-app group-hover:text-brand-secondary transition-colors wrap-break-word whitespace-normal leading-snug">
                                {p.name}
                            </h4>
                            <div className="flex items-center justify-between gap-2 mt-2.5">
                                <div className="flex flex-wrap gap-1.5 min-w-0">
                                    {p.tags.slice(0, 2).map((tag) => (
                                        <span
                                            key={tag}
                                            className="text-[10px] font-medium text-muted-app/80 bg-white/5 border border-white/8 rounded-md px-1.5 py-0.5"
                                        >
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                    <button
                                        onClick={(e) => handleBookmark(e, p)}
                                        className={cn(
                                            "p-1.5 rounded-lg transition-colors cursor-pointer",
                                            bookmarked.has(
                                                `${p.contestId}${p.index}`,
                                            )
                                                ? "text-brand-primary bg-brand-primary/10"
                                                : "text-muted-app hover:text-brand-secondary hover:bg-brand-secondary/10",
                                        )}
                                        title="Bookmark problem"
                                        aria-label="Bookmark problem"
                                    >
                                        <Bookmark
                                            size={14}
                                            fill={
                                                bookmarked.has(
                                                    `${p.contestId}${p.index}`,
                                                )
                                                    ? "currentColor"
                                                    : "none"
                                            }
                                        />
                                    </button>
                                    <ExternalLink
                                        size={13}
                                        className="text-muted-app/50 group-hover:text-brand-secondary transition-colors"
                                    />
                                </div>
                            </div>
                        </div>
                    </a>
                ))}
            </div>

            <BookmarkNoteModal
                isOpen={!!activeBookmark}
                onClose={handleSkipNote}
                onSave={handleSaveNote}
                onSkip={handleSkipNote}
                problemName={activeBookmark?.name || ""}
            />

            <p className="text-[11px] text-muted-app/75 leading-relaxed pt-1">
                <Sparkles
                    size={11}
                    className="inline mr-1.5 text-brand-secondary"
                />
                Selected near your current rating so each problem is challenging
                yet achievable.
            </p>
        </div>
    );
}

export const Recommendations = React.memo(RecommendationsImpl);
