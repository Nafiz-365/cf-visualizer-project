import React, { useEffect, useMemo, useState } from "react";
import {
    Bookmark,
    Edit3,
    Trash2,
    ExternalLink,
    Search,
    Tag,
    X,
    Lock,
    StickyNote,
    Loader2,
} from "lucide-react";
import { Card } from "./ui/Card";
import { Button } from "./ui/Button";
import { useAuth } from "../contexts/AuthContext";
import { cn } from "../lib/utils";

interface BookmarkType {
    id: number;
    problem_id: string;
    problem_name: string;
    created_at: string;
}

interface NoteType {
    id: number;
    problem_id: string;
    note: string;
    created_at: string;
}

function BookmarksAndNotesImpl() {
    const { userHandle } = useAuth();
    const [bookmarks, setBookmarks] = useState<BookmarkType[]>([]);
    const [notes, setNotes] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(true);
    const [isUnauthorized, setIsUnauthorized] = useState(false);
    const [editingNote, setEditingNote] = useState<string | null>(null);
    const [noteDraft, setNoteDraft] = useState("");
    const [savingNote, setSavingNote] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [activeTags, setActiveTags] = useState<Set<string>>(new Set());

    useEffect(() => {
        fetchData();

        const handleUpdate = () => {
            fetchData();
        };

        window.addEventListener("bookmarksUpdated", handleUpdate);
        return () =>
            window.removeEventListener("bookmarksUpdated", handleUpdate);
    }, [userHandle]);

    const fetchData = async () => {
        setLoading(true);
        setIsUnauthorized(false);
        try {
            const [bRes, nRes] = await Promise.all([
                fetch("/api/bookmarks"),
                fetch("/api/notes"),
            ]);

            if (bRes.status === 401 || nRes.status === 401) {
                setIsUnauthorized(true);
                setBookmarks([]);
                setNotes({});
                return;
            }

            const bData = await bRes.json();
            const nData = await nRes.json();

            if (bData.success) {
                setBookmarks(bData.bookmarks);
            }
            if (nData.success) {
                const notesMap: Record<string, string> = {};
                nData.notes.forEach((n: NoteType) => {
                    notesMap[n.problem_id] = n.note;
                });
                setNotes(notesMap);
            }
        } catch (e) {
            console.error("Failed to fetch bookmarks/notes", e);
        } finally {
            setLoading(false);
        }
    };

    const handleRemoveBookmark = async (problemId: string) => {
        try {
            const res = await fetch(
                `/api/bookmarks/${encodeURIComponent(problemId)}`,
                { method: "DELETE" },
            );
            if (!res.ok) return;
            setBookmarks((prev) =>
                prev.filter((b) => b.problem_id !== problemId),
            );
            setNotes((prev) => {
                const next = { ...prev };
                delete next[problemId];
                return next;
            });
        } catch (e) {
            console.error(e);
        }
    };

    const handleSaveNote = async (problemId: string) => {
        setSavingNote(true);
        try {
            const res = await fetch("/api/notes", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ problemId, note: noteDraft }),
            });
            if (!res.ok) return;
            setNotes((prev) => ({ ...prev, [problemId]: noteDraft }));
            setEditingNote(null);
        } catch (e) {
            console.error(e);
        } finally {
            setSavingNote(false);
        }
    };

    const allTags = useMemo(() => {
        const tags = new Set<string>();
        bookmarks.forEach((b) => {
            const note = notes[b.problem_id];
            if (note) {
                const matches = note.match(/#[\w-]+\b/g);
                if (matches) {
                    matches.forEach((m) =>
                        tags.add(m.substring(1).toLowerCase()),
                    );
                }
            }
        });
        return Array.from(tags).sort();
    }, [notes, bookmarks]);

    const filteredBookmarks = useMemo(() => {
        const validActiveTags = Array.from(activeTags).filter((t) =>
            allTags.includes(t),
        );

        return bookmarks.filter((b) => {
            const note = notes[b.problem_id] || "";
            const searchLower = searchQuery.toLowerCase();

            const matchesSearch =
                b.problem_name.toLowerCase().includes(searchLower) ||
                b.problem_id.toLowerCase().includes(searchLower) ||
                note.toLowerCase().includes(searchLower);

            if (validActiveTags.length === 0) return matchesSearch;

            const noteTags = (note.match(/#[\w-]+\b/g) || []).map((t) =>
                t.substring(1).toLowerCase(),
            );
            return (
                matchesSearch &&
                validActiveTags.every((t) => noteTags.includes(t))
            );
        });
    }, [bookmarks, notes, searchQuery, activeTags, allTags]);

    const notesCount = useMemo(
        () =>
            bookmarks.filter((b) => (notes[b.problem_id] || "").trim().length > 0)
                .length,
        [bookmarks, notes],
    );

    const toggleTag = (tag: string) => {
        setActiveTags((prev) => {
            const next = new Set(prev);
            if (next.has(tag)) next.delete(tag);
            else next.add(tag);
            return next;
        });
    };

    const renderNoteWithTags = (text: string) => {
        if (!text) return null;
        const parts = text.split(/(#[\w-]+\b)/g);
        return parts.map((part, i) => {
            if (part.startsWith("#")) {
                return (
                    <span
                        key={i}
                        className="inline-block px-1.5 py-0.5 mx-0.5 rounded-md text-[11px] font-medium bg-brand-secondary/15 border border-brand-secondary/25 text-brand-secondary"
                    >
                        {part}
                    </span>
                );
            }
            return <span key={i}>{part}</span>;
        });
    };

    if (loading) {
        return (
            <div className="space-y-5 md:space-y-6">
                <div className="h-36 rounded-3xl border border-white/10 bg-white/4 animate-pulse" />
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                    {[0, 1, 2, 3].map((i) => (
                        <div
                            key={i}
                            className="h-44 rounded-3xl border border-white/10 bg-white/4 animate-pulse"
                        />
                    ))}
                </div>
            </div>
        );
    }

    if (isUnauthorized) {
        return (
            <Card className="p-10 sm:p-14 flex flex-col items-center justify-center text-center min-h-[360px]">
                <div className="relative z-10 flex flex-col items-center">
                    <div className="w-14 h-14 rounded-2xl bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center mb-5">
                        <Lock size={24} className="text-brand-primary" />
                    </div>
                    <h3 className="text-xl font-display font-bold text-text-app mb-2">
                        Sign in to view saved problems
                    </h3>
                    <p className="text-sm text-muted-app max-w-sm leading-relaxed">
                        Bookmarks and private notes are tied to your account.
                        Sign in from the homepage to access them.
                    </p>
                </div>
            </Card>
        );
    }

    return (
        <div className="space-y-5 md:space-y-6">
            {/* Header Bento (matches Overview / AI / Prep / Social / Contest Analyzer / Predictor) */}
            <div className="rounded-3xl border border-white/10 bg-linear-to-br from-brand-primary/10 via-card-app/75 to-brand-secondary/8 backdrop-blur-2xl p-5 sm:p-6 relative overflow-hidden shadow-[0_12px_40px_-18px_rgba(0,0,0,0.65)]">
                <div className="absolute -top-24 -right-24 w-72 h-72 bg-brand-secondary/10 rounded-full blur-3xl pointer-events-none" />
                <div className="relative z-10 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">
                    <div className="min-w-0">
                        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-brand-secondary/20 bg-brand-secondary/10 mb-3">
                            <Bookmark
                                size={11}
                                className="text-brand-secondary"
                            />
                            <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-brand-secondary font-bold">
                                Saved
                            </span>
                        </div>
                        <h2 className="text-2xl md:text-3xl font-display font-bold text-text-app tracking-tight">
                            Bookmarks &amp; Notes
                        </h2>
                        <p className="text-xs sm:text-sm text-muted-app mt-1.5 leading-relaxed max-w-xl">
                            Keep track of problems to revisit and organize your
                            personal notes with{" "}
                            <span className="font-mono text-text-app">#tags</span>.
                        </p>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 shrink-0">
                        <div className="rounded-2xl border border-white/10 bg-white/4 px-3.5 sm:px-4 py-3 text-center sm:text-left">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-app/75">
                                Saved
                            </p>
                            <p className="mt-1 text-lg font-display font-bold text-text-app kpi-value leading-none">
                                {bookmarks.length}
                            </p>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/4 px-3.5 sm:px-4 py-3 text-center sm:text-left">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-app/75">
                                Notes
                            </p>
                            <p className="mt-1 text-lg font-display font-bold text-brand-primary kpi-value leading-none">
                                {notesCount}
                            </p>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/4 px-3.5 sm:px-4 py-3 text-center sm:text-left">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-app/75">
                                Tags
                            </p>
                            <p className="mt-1 text-lg font-display font-bold text-brand-secondary kpi-value leading-none">
                                {allTags.length}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Search & Tag Filter Bar */}
            <Card className="p-4 sm:p-5">
                <div className="relative z-10 space-y-3.5">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                        <div className="relative flex-1 min-w-0">
                            <Search
                                size={15}
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-app/60 pointer-events-none"
                            />
                            <input
                                type="text"
                                placeholder="Search problems, IDs, or note text…"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-white/4 border border-white/10 rounded-xl py-2.5 pl-10 pr-9 text-sm text-text-app placeholder:text-muted-app/50 focus:outline-none focus:border-brand-primary/50 focus:bg-white/6 transition-colors"
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={() => setSearchQuery("")}
                                    aria-label="Clear search"
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-muted-app hover:text-text-app hover:bg-white/10 transition-colors cursor-pointer"
                                >
                                    <X size={14} />
                                </button>
                            )}
                        </div>
                        {(searchQuery || activeTags.size > 0) && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                    setSearchQuery("");
                                    setActiveTags(new Set());
                                }}
                                className="self-start sm:self-auto text-xs rounded-xl px-3 h-10 shrink-0"
                            >
                                Clear filters
                            </Button>
                        )}
                    </div>

                    {allTags.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-white/8">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-muted-app/75 mr-1">
                                <Tag size={12} /> Tags:
                            </span>
                            {allTags.map((tag) => {
                                const selected = activeTags.has(tag);
                                return (
                                    <button
                                        key={tag}
                                        type="button"
                                        onClick={() => toggleTag(tag)}
                                        className={cn(
                                            "px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer",
                                            selected
                                                ? "bg-brand-secondary/20 text-brand-secondary border-brand-secondary/40"
                                                : "bg-white/4 text-muted-app border-white/8 hover:bg-white/8 hover:text-text-app",
                                        )}
                                    >
                                        #{tag}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>
            </Card>

            {/* Saved Problems Grid */}
            {filteredBookmarks.length === 0 ? (
                <Card className="p-10 sm:p-14 text-center">
                    <div className="relative z-10 flex flex-col items-center">
                        <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-4">
                            <Bookmark
                                size={22}
                                className="text-muted-app/50"
                            />
                        </div>
                        <h3 className="text-base font-display font-bold text-text-app mb-1">
                            {bookmarks.length === 0
                                ? "No saved problems yet"
                                : "No matches found"}
                        </h3>
                        <p className="text-xs sm:text-sm text-muted-app max-w-sm leading-relaxed">
                            {bookmarks.length === 0
                                ? "Bookmark problems from the Preparation tab to build your personal study list."
                                : "Try a different search term or clear your active tag filters."}
                        </p>
                    </div>
                </Card>
            ) : (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 md:gap-5">
                    {filteredBookmarks.map((b) => {
                        const contestPart = b.problem_id.replace(/\D/g, "");
                        const indexPart = b.problem_id.replace(/[0-9]/g, "");
                        const problemUrl = `https://codeforces.com/contest/${contestPart}/problem/${indexPart}`;
                        const noteText = notes[b.problem_id] || "";
                        const isEditing = editingNote === b.problem_id;

                        return (
                            <Card
                                key={b.problem_id}
                                className="p-5 flex flex-col justify-between gap-4 min-w-0"
                            >
                                <div className="relative z-10 space-y-4">
                                    {/* Problem header */}
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2 mb-1.5">
                                                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-brand-primary/10 border border-brand-primary/20 text-[10px] font-mono font-semibold text-brand-primary kpi-value">
                                                    {b.problem_id}
                                                </span>
                                                <span className="text-[11px] text-muted-app/70">
                                                    Saved{" "}
                                                    {new Date(
                                                        b.created_at,
                                                    ).toLocaleDateString()}
                                                </span>
                                            </div>
                                            <h4 className="text-sm sm:text-base font-semibold text-text-app leading-snug wrap-break-word">
                                                {b.problem_name}
                                            </h4>
                                        </div>

                                        <div className="flex items-center gap-1 shrink-0">
                                            <a
                                                href={problemUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                title="Open on Codeforces"
                                                aria-label={`Open ${b.problem_name} on Codeforces`}
                                                className="p-2 text-muted-app hover:text-brand-primary hover:bg-brand-primary/10 rounded-lg transition-colors"
                                            >
                                                <ExternalLink size={15} />
                                            </a>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleRemoveBookmark(
                                                        b.problem_id,
                                                    )
                                                }
                                                title="Remove bookmark"
                                                aria-label={`Remove ${b.problem_name}`}
                                                className="p-2 text-muted-app hover:text-rose-400 hover:bg-rose-400/10 rounded-lg transition-colors cursor-pointer"
                                            >
                                                <Trash2 size={15} />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Note area */}
                                    <div className="pt-3.5 border-t border-white/8">
                                        {isEditing ? (
                                            <div className="space-y-2.5">
                                                <textarea
                                                    value={noteDraft}
                                                    onChange={(e) =>
                                                        setNoteDraft(
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="Write your note here (use #dp, #greedy, etc. to tag it)…"
                                                    className="w-full h-24 bg-white/4 border border-white/10 rounded-xl p-3 text-xs sm:text-sm text-text-app placeholder:text-muted-app/45 focus:outline-none focus:border-brand-secondary/50 resize-none"
                                                />
                                                <div className="flex gap-2 justify-end">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() =>
                                                            setEditingNote(null)
                                                        }
                                                        className="px-3.5 h-8 text-xs rounded-lg"
                                                    >
                                                        Cancel
                                                    </Button>
                                                    <Button
                                                        variant="primary"
                                                        size="sm"
                                                        disabled={savingNote}
                                                        onClick={() =>
                                                            handleSaveNote(
                                                                b.problem_id,
                                                            )
                                                        }
                                                        className="px-3.5 h-8 text-xs rounded-lg gap-1.5"
                                                    >
                                                        {savingNote && (
                                                            <Loader2
                                                                size={12}
                                                                className="animate-spin"
                                                            />
                                                        )}
                                                        Save Note
                                                    </Button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0 flex-1">
                                                    {noteText ? (
                                                        <p className="text-xs sm:text-sm text-muted-app whitespace-pre-wrap leading-relaxed wrap-break-word">
                                                            {renderNoteWithTags(
                                                                noteText,
                                                            )}
                                                        </p>
                                                    ) : (
                                                        <p className="text-xs text-muted-app/60 flex items-center gap-1.5">
                                                            <StickyNote
                                                                size={13}
                                                                className="shrink-0"
                                                            />
                                                            No note yet — add{" "}
                                                            <span className="font-mono">
                                                                #tags
                                                            </span>{" "}
                                                            to organize.
                                                        </p>
                                                    )}
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setEditingNote(
                                                            b.problem_id,
                                                        );
                                                        setNoteDraft(noteText);
                                                    }}
                                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-white/10 bg-white/4 text-[11px] font-medium text-muted-app hover:text-text-app hover:bg-white/8 transition-colors shrink-0 cursor-pointer"
                                                >
                                                    <Edit3 size={12} />
                                                    {noteText ? "Edit" : "Add"}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </Card>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export const BookmarksAndNotes = React.memo(BookmarksAndNotesImpl);
