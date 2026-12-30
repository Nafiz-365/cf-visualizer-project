import React, { useEffect, useState } from "react";
import { Contest } from "../types";
import { CodeforcesService } from "../services/codeforces";
import { Calendar, Clock, ExternalLink } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { cn } from "../lib/utils";

export function UpcomingContests() {
    const [contests, setContests] = useState<Contest[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadContests() {
            try {
                const allContests = await CodeforcesService.getContests();
                const upcoming = allContests
                    .filter((c) => c.phase === "BEFORE" || c.phase === "CODING")
                    .sort(
                        (a, b) =>
                            (a.startTimeSeconds || 0) -
                            (b.startTimeSeconds || 0),
                    )
                    .slice(0, 8);
                setContests(upcoming);
            } catch (err) {
                console.error("Failed to fetch contests:", err);
            } finally {
                setLoading(false);
            }
        }
        loadContests();
    }, []);

    if (loading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[1, 2, 3, 4].map((i) => (
                    <div
                        key={i}
                        className="h-24 bg-white/5 animate-pulse rounded-xl border border-white/5"
                    />
                ))}
            </div>
        );
    }

    if (!contests.length) {
        return (
            <div className="rounded-2xl border border-dashed border-white/10 bg-white/2 px-4 py-10 text-center">
                <Calendar
                    size={22}
                    className="mx-auto text-muted-app/45 mb-2"
                />
                <p className="text-sm font-medium text-text-app">
                    No upcoming contests found
                </p>
                <p className="text-xs text-muted-app/75 mt-1">
                    Check back later for the latest Codeforces schedule.
                </p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {contests.map((contest) => {
                const isLive = contest.phase === "CODING";
                return (
                    <a
                        key={contest.id}
                        href={`https://codeforces.com/contests/${contest.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block group min-w-0"
                    >
                        <div className="h-full p-4 rounded-xl border border-white/8 bg-white/3 hover:bg-white/6 hover:border-brand-primary/35 transition-all duration-200 flex flex-col justify-between gap-3">
                            <div>
                                <div className="flex items-center justify-between gap-2 mb-2">
                                    <span
                                        className={cn(
                                            "inline-flex items-center gap-1.5 text-[10px] font-semibold px-2 py-0.5 rounded-full border",
                                            isLive
                                                ? "bg-rose-500/10 text-rose-400 border-rose-500/25"
                                                : "bg-brand-primary/10 text-brand-primary border-brand-primary/20",
                                        )}
                                    >
                                        {isLive && (
                                            <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
                                        )}
                                        {isLive ? "Live Now" : "Scheduled"}
                                    </span>
                                    <ExternalLink
                                        size={13}
                                        className="text-muted-app/45 group-hover:text-brand-primary transition-colors shrink-0"
                                    />
                                </div>
                                <h4 className="text-sm font-semibold text-text-app group-hover:text-brand-primary transition-colors wrap-break-word whitespace-normal leading-snug">
                                    {contest.name}
                                </h4>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/6 text-[11px] text-muted-app font-mono">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="inline-flex items-center gap-1">
                                        <Clock size={11} />
                                        {contest.startTimeSeconds &&
                                            formatDistanceToNow(
                                                contest.startTimeSeconds * 1000,
                                                { addSuffix: true },
                                            )}
                                    </span>
                                    <span className="text-muted-app/40">·</span>
                                    <span className="kpi-value">
                                        {(contest.durationSeconds / 3600).toFixed(1)}h
                                    </span>
                                </div>
                                <span
                                    className={cn(
                                        "text-[10px] font-sans font-semibold",
                                        isLive
                                            ? "text-rose-400"
                                            : "text-brand-primary",
                                    )}
                                >
                                    {isLive ? "Join Now →" : "Open →"}
                                </span>
                            </div>
                        </div>
                    </a>
                );
            })}
        </div>
    );
}
