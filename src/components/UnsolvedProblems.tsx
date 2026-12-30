import React, { useMemo, useState, useEffect } from "react";
import { Submission } from "../types";
import { AlertCircle, ArrowRight, ExternalLink, Bookmark } from "lucide-react";
import { cn } from "../lib/utils";
import { BookmarkNoteModal } from "./BookmarkNoteModal";

interface UnsolvedProblemsProps {
    submissions: Submission[];
}

export function UnsolvedProblems({ submissions }: UnsolvedProblemsProps) {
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
    const unsolved = useMemo(() => {
        const solvedIds = new Set(
            submissions
                .filter((s) => s.verdict === "OK")
                .map((s) => `${s.problem.contestId}-${s.problem.index}`),
        );

        // Problems attempted but never solved
        const attempts = new Map<string, { problem: any; count: number }>();
        submissions.forEach((s) => {
            const id = `${s.problem.contestId}-${s.problem.index}`;
            if (!solvedIds.has(id)) {
                const current = attempts.get(id) || {
                    problem: s.problem,
                    count: 0,
                };
                attempts.set(id, { ...current, count: current.count + 1 });
            }
        });

        return Array.from(attempts.values())
            .sort((a, b) => {
                const scoreA = (a.problem.rating || 0) + a.count * 40;
                const scoreB = (b.problem.rating || 0) + b.count * 40;
                return scoreB - scoreA;
            })
            .slice(0, 10);
    }, [submissions]);

    if (unsolved.length === 0) {
        return (
            <div className="relative z-10 space-y-4">
                <div className="flex items-center gap-2">
                    <AlertCircle size={16} className="text-emerald-400" />
                    <h3 className="text-xs font-bold text-text-app uppercase tracking-[0.16em]">
                        Unsolved Attempts
                    </h3>
                </div>
                <div className="rounded-2xl border border-dashed border-white/10 bg-white/2 px-4 py-10 text-center">
                    <p className="text-xs font-medium text-emerald-400">
                        All attempted problems solved!
                    </p>
                    <p className="text-[11px] text-muted-app/65 mt-1">
                        Nothing pending in your recent submissions.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="relative z-10 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/8">
                <div className="flex items-center gap-2">
                    <AlertCircle size={16} className="text-rose-400" />
                    <h3 className="text-xs font-bold text-text-app uppercase tracking-[0.16em]">
                        Unsolved Attempts
                    </h3>
                </div>
                <span className="rounded-full bg-rose-500/10 border border-rose-500/20 px-2.5 py-0.5 text-[10px] font-mono font-semibold text-rose-400 kpi-value">
                    {unsolved.length} pending
                </span>
            </div>

            <div className="space-y-2.5 max-h-80 sm:max-h-104 overflow-y-auto pr-1 custom-scrollbar">
                {unsolved.map(({ problem, count }) => (
                    <a
                        key={`${problem.contestId}-${problem.index}`}
                        href={`https://codeforces.com/contest/${problem.contestId}/problem/${problem.index}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block group"
                    >
                        <div className="flex items-start justify-between gap-3 p-3.5 rounded-xl bg-white/3 hover:bg-rose-500/6 border border-white/8 hover:border-rose-500/30 transition-all duration-200">
                            <div className="flex-1 min-w-0 space-y-1.5">
                                <div className="flex items-baseline gap-2 min-w-0">
                                    <span className="text-[11px] font-mono font-bold text-brand-primary shrink-0">
                                        {problem.index}
                                    </span>
                                    <h4 className="text-[13px] font-semibold text-text-app wrap-break-word whitespace-normal leading-snug group-hover:text-rose-300 transition-colors min-w-0">
                                        {problem.name}
                                    </h4>
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-[10px] font-mono text-muted-app/80 bg-white/5 border border-white/8 px-1.5 py-0.5 rounded-md kpi-value">
                                        {problem.rating || "Unrated"}
                                    </span>
                                    <span className="text-[10px] font-medium text-rose-300 bg-rose-500/10 border border-rose-500/20 px-1.5 py-0.5 rounded-md kpi-value">
                                        {count} {count === 1 ? "attempt" : "attempts"}
                                    </span>
                                </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0 pt-0.5">
                                <button
                                    onClick={(e) => handleBookmark(e, problem)}
                                    className={cn(
                                        "p-1.5 rounded-lg transition-colors cursor-pointer",
                                        bookmarked.has(
                                            `${problem.contestId}${problem.index}`,
                                        )
                                            ? "text-brand-primary bg-brand-primary/10"
                                            : "text-muted-app hover:text-rose-300 hover:bg-rose-500/10",
                                    )}
                                    title="Bookmark problem"
                                    aria-label="Bookmark problem"
                                >
                                    <Bookmark
                                        size={14}
                                        fill={
                                            bookmarked.has(
                                                `${problem.contestId}${problem.index}`,
                                            )
                                                ? "currentColor"
                                                : "none"
                                        }
                                    />
                                </button>
                                <ExternalLink
                                    size={13}
                                    className="text-muted-app/50 group-hover:text-rose-300 transition-colors"
                                />
                            </div>
                        </div>
                    </a>
                ))}
            </div>

            {unsolved.length > 5 && (
                <p className="text-[11px] text-muted-app/75 leading-relaxed pt-1">
                    Upsolving past failed attempts is one of the fastest ways to
                    close rating gaps.
                </p>
            )}

            <BookmarkNoteModal
                isOpen={!!activeBookmark}
                onClose={handleSkipNote}
                onSave={handleSaveNote}
                onSkip={handleSkipNote}
                problemName={activeBookmark?.name || ""}
            />
        </div>
    );
}
