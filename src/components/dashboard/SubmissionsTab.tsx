import React, { useMemo, useState } from "react";
import {
    RefreshCcw,
    Search,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Code2,
    ExternalLink,
    X,
} from "lucide-react";
import { format } from "date-fns";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";
import { cn } from "../../lib/utils";

const PAGE_SIZE = 50;

function formatVerdict(verdict?: string): {
    label: string;
    className: string;
    dot: string;
} {
    if (verdict === "OK") {
        return {
            label: "Accepted",
            className:
                "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
            dot: "bg-emerald-400",
        };
    }
    if (verdict === "WRONG_ANSWER") {
        return {
            label: "Wrong Answer",
            className: "bg-rose-500/10 border-rose-500/20 text-rose-400",
            dot: "bg-rose-400",
        };
    }
    if (verdict === "TIME_LIMIT_EXCEEDED") {
        return {
            label: "TLE",
            className: "bg-amber-500/10 border-amber-500/20 text-amber-400",
            dot: "bg-amber-400",
        };
    }
    if (verdict === "MEMORY_LIMIT_EXCEEDED") {
        return {
            label: "MLE",
            className: "bg-orange-500/10 border-orange-500/20 text-orange-400",
            dot: "bg-orange-400",
        };
    }
    if (verdict === "RUNTIME_ERROR") {
        return {
            label: "Runtime Error",
            className: "bg-rose-500/10 border-rose-500/20 text-rose-400",
            dot: "bg-rose-400",
        };
    }
    if (verdict === "COMPILATION_ERROR") {
        return {
            label: "Compile Error",
            className: "bg-white/5 border-white/15 text-muted-app",
            dot: "bg-muted-app",
        };
    }
    return {
        label: (verdict || "Unknown").replace(/_/g, " "),
        className: "bg-rose-500/10 border-rose-500/20 text-rose-400",
        dot: "bg-rose-400",
    };
}

function SubmissionsTabImpl({
    submissions,
    processedSubmissions,
    searchQuery,
    setSearchQuery,
    verdictFilter,
    setVerdictFilter,
    languageFilter,
    setLanguageFilter,
    availableLanguages,
    sortKey,
    sortDirection,
    toggleSort,
    refreshing,
    refreshSubmissions,
    setSelectedSubmission,
}: any) {
    const [page, setPage] = useState(0);
    const totalItems = processedSubmissions.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
    const currentPage = Math.min(page, totalPages - 1);
    const paged = processedSubmissions.slice(
        currentPage * PAGE_SIZE,
        (currentPage + 1) * PAGE_SIZE,
    );

    const acceptedTotal = useMemo(
        () =>
            (submissions || []).filter((s: any) => s.verdict === "OK").length,
        [submissions],
    );

    const hasFilters =
        Boolean(searchQuery) ||
        verdictFilter !== "ALL" ||
        languageFilter !== "ALL";

    const clearFilters = () => {
        setSearchQuery("");
        setVerdictFilter("ALL");
        setLanguageFilter("ALL");
        setPage(0);
    };

    return (
        <div className="space-y-5 md:space-y-6">
            {/* Header Bento (matches every other redesigned tab) */}
            <div className="rounded-3xl border border-white/10 bg-linear-to-br from-brand-primary/10 via-card-app/75 to-brand-secondary/8 backdrop-blur-2xl p-5 sm:p-6 relative overflow-hidden shadow-[0_12px_40px_-18px_rgba(0,0,0,0.65)]">
                <div className="absolute -top-24 -right-24 w-72 h-72 bg-brand-primary/10 rounded-full blur-3xl pointer-events-none" />
                <div className="relative z-10 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">
                    <div className="min-w-0">
                        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-brand-primary/20 bg-brand-primary/10 mb-3">
                            <Code2 size={11} className="text-brand-primary" />
                            <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-brand-primary font-bold">
                                History
                            </span>
                        </div>
                        <h2 className="text-2xl md:text-3xl font-display font-bold text-text-app tracking-tight">
                            Submission History
                        </h2>
                        <p className="text-xs sm:text-sm text-muted-app mt-1.5 leading-relaxed max-w-xl">
                            Search, filter, and inspect every submission synced
                            from Codeforces. Click any row for full details.
                        </p>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 shrink-0">
                        <div className="rounded-2xl border border-white/10 bg-white/4 px-3.5 sm:px-4 py-3 text-center sm:text-left">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-app/75">
                                Total
                            </p>
                            <p className="mt-1 text-lg font-display font-bold text-text-app kpi-value leading-none">
                                {(submissions || []).length.toLocaleString()}
                            </p>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/4 px-3.5 sm:px-4 py-3 text-center sm:text-left">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-app/75">
                                Accepted
                            </p>
                            <p className="mt-1 text-lg font-display font-bold text-emerald-400 kpi-value leading-none">
                                {acceptedTotal.toLocaleString()}
                            </p>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/4 px-3.5 sm:px-4 py-3 text-center sm:text-left">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-app/75">
                                Matching
                            </p>
                            <p className="mt-1 text-lg font-display font-bold text-brand-primary kpi-value leading-none">
                                {totalItems.toLocaleString()}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters + Table Card */}
            <Card className="p-0 overflow-hidden">
                {/* Filter Toolbar */}
                <div className="relative z-10 p-4 sm:p-5 border-b border-white/8 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="relative flex-1 min-w-0">
                        <Search
                            size={15}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-app/60 pointer-events-none"
                        />
                        <input
                            type="text"
                            placeholder="Search by problem name or ID…"
                            className="w-full pl-10 pr-9 py-2.5 bg-white/4 border border-white/10 rounded-xl text-sm text-text-app placeholder:text-muted-app/50 focus:outline-none focus:border-brand-primary/50 focus:bg-white/6 transition-colors"
                            value={searchQuery}
                            onChange={(e) => {
                                setSearchQuery(e.target.value);
                                setPage(0);
                            }}
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                aria-label="Clear search"
                                onClick={() => {
                                    setSearchQuery("");
                                    setPage(0);
                                }}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-muted-app hover:text-text-app hover:bg-white/10 transition-colors cursor-pointer"
                            >
                                <X size={14} />
                            </button>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <div className="relative">
                            <select
                                aria-label="Filter by verdict"
                                className="pl-3 pr-8 py-2.5 bg-white/4 border border-white/10 hover:border-white/20 rounded-xl text-xs font-medium text-text-app appearance-none focus:outline-none focus:border-brand-primary/50 transition-colors cursor-pointer"
                                value={verdictFilter}
                                onChange={(e) => {
                                    setVerdictFilter(e.target.value);
                                    setPage(0);
                                }}
                            >
                                <option value="ALL" className="bg-bg-app">
                                    All verdicts
                                </option>
                                <option value="OK" className="bg-bg-app">
                                    Accepted
                                </option>
                                <option
                                    value="WRONG_ANSWER"
                                    className="bg-bg-app"
                                >
                                    Wrong Answer
                                </option>
                                <option
                                    value="TIME_LIMIT_EXCEEDED"
                                    className="bg-bg-app"
                                >
                                    TLE
                                </option>
                                <option
                                    value="MEMORY_LIMIT_EXCEEDED"
                                    className="bg-bg-app"
                                >
                                    MLE
                                </option>
                                <option
                                    value="RUNTIME_ERROR"
                                    className="bg-bg-app"
                                >
                                    Runtime Error
                                </option>
                            </select>
                            <ChevronDown
                                size={14}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-muted-app"
                            />
                        </div>

                        {Array.isArray(availableLanguages) &&
                            availableLanguages.length > 0 && (
                                <div className="relative">
                                    <select
                                        aria-label="Filter by language"
                                        className="max-w-44 pl-3 pr-8 py-2.5 bg-white/4 border border-white/10 hover:border-white/20 rounded-xl text-xs font-medium text-text-app appearance-none focus:outline-none focus:border-brand-primary/50 transition-colors cursor-pointer truncate"
                                        value={languageFilter}
                                        onChange={(e) => {
                                            setLanguageFilter(e.target.value);
                                            setPage(0);
                                        }}
                                    >
                                        <option
                                            value="ALL"
                                            className="bg-bg-app"
                                        >
                                            All languages
                                        </option>
                                        {availableLanguages.map(
                                            (lang: string) => (
                                                <option
                                                    key={lang}
                                                    value={lang}
                                                    className="bg-bg-app"
                                                >
                                                    {lang}
                                                </option>
                                            ),
                                        )}
                                    </select>
                                    <ChevronDown
                                        size={14}
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-muted-app"
                                    />
                                </div>
                            )}

                        {hasFilters && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={clearFilters}
                                className="h-10 px-3 rounded-xl text-xs"
                            >
                                Clear
                            </Button>
                        )}

                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={refreshSubmissions}
                            isLoading={refreshing}
                            aria-label="Refresh submissions"
                            title="Refresh submissions"
                            className="h-10 px-3 rounded-xl gap-1.5 text-xs"
                        >
                            {!refreshing && <RefreshCcw size={14} />}
                            <span className="hidden sm:inline">Refresh</span>
                        </Button>
                    </div>
                </div>

                {paged.length === 0 ? (
                    <div className="relative z-10 py-14 px-4 text-center">
                        <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-3">
                            <Code2 size={20} className="text-muted-app/45" />
                        </div>
                        <p className="text-sm font-semibold text-text-app">
                            No matching submissions
                        </p>
                        <p className="text-xs text-muted-app/75 mt-1">
                            Try adjusting your search or filter selections.
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Mobile stacked card list (no horizontal scroll needed) */}
                        <div className="relative z-10 md:hidden divide-y divide-white/8">
                            {paged.map((sub: any) => {
                                const v = formatVerdict(sub.verdict);
                                return (
                                    <div
                                        key={sub.id}
                                        onClick={() =>
                                            setSelectedSubmission(sub)
                                        }
                                        className="p-4 hover:bg-white/4 transition-colors cursor-pointer space-y-2.5"
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="min-w-0">
                                                <a
                                                    href={`https://codeforces.com/contest/${sub.problem.contestId}/problem/${sub.problem.index}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    onClick={(e) =>
                                                        e.stopPropagation()
                                                    }
                                                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-text-app hover:text-brand-primary transition-colors wrap-break-word"
                                                >
                                                    <span>
                                                        {sub.problem.name}
                                                    </span>
                                                    <ExternalLink
                                                        size={12}
                                                        className="text-muted-app/50 shrink-0"
                                                    />
                                                </a>
                                                <p className="text-[11px] font-mono text-muted-app/75 mt-0.5 kpi-value">
                                                    {sub.problem.contestId}
                                                    {sub.problem.index}
                                                </p>
                                            </div>
                                            <span
                                                className={cn(
                                                    "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[10px] font-semibold shrink-0",
                                                    v.className,
                                                )}
                                            >
                                                <span
                                                    className={cn(
                                                        "w-1.5 h-1.5 rounded-full",
                                                        v.dot,
                                                    )}
                                                />
                                                {v.label}
                                            </span>
                                        </div>

                                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-muted-app/80">
                                            <span className="truncate max-w-[55%]">
                                                {sub.programmingLanguage}
                                            </span>
                                            <span className="kpi-value shrink-0">
                                                {sub.timeConsumedMillis}ms ·{" "}
                                                {format(
                                                    new Date(
                                                        sub.creationTimeSeconds *
                                                            1000,
                                                    ),
                                                    "MMM d, HH:mm",
                                                )}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Desktop table */}
                        <div className="relative z-10 hidden md:block max-h-[620px] overflow-y-auto overflow-x-auto custom-scrollbar">
                            <table className="w-full text-left border-collapse">
                                <thead className="sticky top-0 z-10 bg-bg-app/95 backdrop-blur-xl border-b border-white/10">
                                    <tr>
                                        {[
                                            { id: "problem", label: "Problem" },
                                            { id: "verdict", label: "Verdict" },
                                            { id: "lang", label: "Language" },
                                            { id: "time", label: "Time" },
                                            { id: "when", label: "Submitted" },
                                        ].map((h) => (
                                            <th
                                                key={h.id}
                                                onClick={() => {
                                                    toggleSort(h.id);
                                                    setPage(0);
                                                }}
                                                className="px-6 py-3.5 text-[10px] uppercase font-bold text-muted-app tracking-[0.16em] cursor-pointer hover:text-text-app transition-colors group/header whitespace-nowrap"
                                            >
                                                <div className="inline-flex items-center gap-1.5">
                                                    {h.label}
                                                    <ChevronDown
                                                        size={12}
                                                        className={cn(
                                                            "transition-transform opacity-0 group-hover/header:opacity-70",
                                                            sortKey === h.id &&
                                                                "opacity-100 text-brand-primary",
                                                            sortKey === h.id &&
                                                                sortDirection ===
                                                                    "asc" &&
                                                                "rotate-180",
                                                        )}
                                                    />
                                                </div>
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/6">
                                    {paged.map((sub: any) => {
                                        const v = formatVerdict(sub.verdict);
                                        return (
                                            <tr
                                                key={sub.id}
                                                onClick={() =>
                                                    setSelectedSubmission(sub)
                                                }
                                                className="group hover:bg-white/4 transition-colors cursor-pointer"
                                            >
                                                <td className="px-6 py-3.5 max-w-xs">
                                                    <div className="flex flex-col min-w-0">
                                                        <a
                                                            href={`https://codeforces.com/contest/${sub.problem.contestId}/problem/${sub.problem.index}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            onClick={(e) =>
                                                                e.stopPropagation()
                                                            }
                                                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-text-app hover:text-brand-primary transition-colors truncate"
                                                        >
                                                            <span className="truncate">
                                                                {
                                                                    sub.problem
                                                                        .name
                                                                }
                                                            </span>
                                                            <ExternalLink
                                                                size={12}
                                                                className="text-muted-app/40 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                                                            />
                                                        </a>
                                                        <span className="text-[11px] font-mono text-muted-app/70 mt-0.5 kpi-value">
                                                            {
                                                                sub.problem
                                                                    .contestId
                                                            }
                                                            {sub.problem.index}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-3.5 whitespace-nowrap">
                                                    <span
                                                        className={cn(
                                                            "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-semibold",
                                                            v.className,
                                                        )}
                                                    >
                                                        <span
                                                            className={cn(
                                                                "w-1.5 h-1.5 rounded-full",
                                                                v.dot,
                                                            )}
                                                        />
                                                        {v.label}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-3.5 text-xs font-mono text-muted-app whitespace-nowrap">
                                                    {sub.programmingLanguage}
                                                </td>
                                                <td className="px-6 py-3.5 text-xs font-mono text-muted-app whitespace-nowrap kpi-value">
                                                    {sub.timeConsumedMillis}ms
                                                </td>
                                                <td className="px-6 py-3.5 text-xs font-mono text-muted-app whitespace-nowrap kpi-value">
                                                    {format(
                                                        new Date(
                                                            sub.creationTimeSeconds *
                                                                1000,
                                                        ),
                                                        "MMM d, HH:mm",
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="relative z-10 px-4 sm:px-6 py-3.5 border-t border-white/8 flex items-center justify-between gap-3 bg-white/2">
                        <span className="text-xs font-mono text-muted-app kpi-value">
                            Page {currentPage + 1} of {totalPages}
                        </span>
                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                aria-label="Previous page"
                                disabled={currentPage <= 0}
                                onClick={() =>
                                    setPage(Math.max(0, currentPage - 1))
                                }
                                className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-white/10 bg-white/4 text-muted-app hover:text-text-app hover:bg-white/8 transition-colors disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                            >
                                <ChevronLeft size={15} />
                            </button>
                            <button
                                type="button"
                                aria-label="Next page"
                                disabled={currentPage >= totalPages - 1}
                                onClick={() =>
                                    setPage(
                                        Math.min(
                                            totalPages - 1,
                                            currentPage + 1,
                                        ),
                                    )
                                }
                                className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-white/10 bg-white/4 text-muted-app hover:text-text-app hover:bg-white/8 transition-colors disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                            >
                                <ChevronRight size={15} />
                            </button>
                        </div>
                    </div>
                )}
            </Card>
        </div>
    );
}

export const SubmissionsTab = React.memo(SubmissionsTabImpl);
