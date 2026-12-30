import React, { useState } from "react";
import {
    Activity,
    AlertTriangle,
    ArrowUp,
    Calendar,
    Clock,
    ExternalLink,
    Loader2,
    Lock,
    Rss,
    Share2,
    Swords,
    Trash2,
    UserPlus,
    Users,
} from "lucide-react";
import { format } from "date-fns";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";
import { UserAvatar } from "../ui/UserAvatar";
import { useAuth } from "../../contexts/AuthContext";
import { cn } from "../../lib/utils";
import { SocialCards } from "../SocialCards";
import { CompareModal } from "../CompareModal";

function SocialTabImpl({
    socialSubTab,
    setSocialSubTab,
    user,
    ratingHistory,
    submissions,
    blogs,
}: any) {
    const { userHandle } = useAuth();
    const [friends, setFriends] = useState<string[]>([]);
    const [friendInput, setFriendInput] = useState("");
    const [friendError, setFriendError] = useState("");
    const [isFriendsLoading, setIsFriendsLoading] = useState(false);
    const [isAddingFriend, setIsAddingFriend] = useState(false);
    const [compareFriend, setCompareFriend] = useState<string | null>(null);

    const isOwnProfile =
        Boolean(userHandle) &&
        userHandle!.toLowerCase() === user.handle.toLowerCase();

    React.useEffect(() => {
        if (socialSubTab === "friends" && isOwnProfile && userHandle) {
            setIsFriendsLoading(true);
            fetch(`/api/friends/${encodeURIComponent(userHandle)}`)
                .then((res) => res.json())
                .then((data) => {
                    if (data.success) setFriends(data.friends);
                })
                .catch((err) => console.error("Failed to fetch friends", err))
                .finally(() => setIsFriendsLoading(false));
        }
    }, [socialSubTab, userHandle, isOwnProfile]);

    const handleAddFriend = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = friendInput.trim();
        if (!trimmed || !userHandle || isAddingFriend) return;
        setFriendError("");
        setIsAddingFriend(true);
        try {
            const res = await fetch(
                `/api/friends/${encodeURIComponent(userHandle)}`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ friendHandle: trimmed }),
                },
            );
            const data = await res.json();
            if (data.success) {
                setFriends((prev) =>
                    prev.includes(trimmed) ? prev : [trimmed, ...prev],
                );
                setFriendInput("");
            } else {
                setFriendError(data.error || "Failed to add friend");
            }
        } catch (e) {
            console.error("Failed to add friend", e);
            setFriendError("Network error while adding friend");
        } finally {
            setIsAddingFriend(false);
        }
    };

    const handleRemoveFriend = async (friendHandle: string) => {
        if (!userHandle) return;
        try {
            const res = await fetch(
                `/api/friends/${encodeURIComponent(userHandle)}/${encodeURIComponent(friendHandle)}`,
                { method: "DELETE" },
            );
            const data = await res.json();
            if (data.success) {
                setFriends((prev) => prev.filter((f) => f !== friendHandle));
            }
        } catch (e) {
            console.error("Failed to remove friend", e);
        }
    };

    const SUB_TABS = [
        { id: "cards", label: "Share Cards", icon: Share2 },
        { id: "stream", label: "Community", icon: Rss },
        { id: "friends", label: "Friends", icon: Users },
    ] as const;

    const safeBlogs = Array.isArray(blogs) ? blogs : [];
    const totalBlogUpvotes = safeBlogs.reduce(
        (sum: number, blog: any) => sum + (blog.rating || 0),
        0,
    );
    const friendsCount = (user as any).friendOfCount || 0;
    const contribution = user.contribution || 0;

    let karmaBadge = {
        label: "Contributor",
        color: "text-muted-app",
        bg: "bg-white/5",
        border: "border-white/10",
    };
    if (contribution >= 100)
        karmaBadge = {
            label: "Top Contributor",
            color: "text-amber-400",
            bg: "bg-amber-400/10",
            border: "border-amber-400/20",
        };
    else if (contribution > 0)
        karmaBadge = {
            label: "Active",
            color: "text-emerald-400",
            bg: "bg-emerald-400/10",
            border: "border-emerald-400/20",
        };
    else if (contribution < 0)
        karmaBadge = {
            label: "Negative",
            color: "text-rose-400",
            bg: "bg-rose-400/10",
            border: "border-rose-400/20",
        };

    let fameBadge = {
        label: "Member",
        color: "text-muted-app",
        bg: "bg-white/5",
        border: "border-white/10",
    };
    if (friendsCount >= 1000)
        fameBadge = {
            label: "Very Popular",
            color: "text-purple-300",
            bg: "bg-purple-400/10",
            border: "border-purple-400/20",
        };
    else if (friendsCount >= 500)
        fameBadge = {
            label: "Well Known",
            color: "text-pink-300",
            bg: "bg-pink-400/10",
            border: "border-pink-400/20",
        };
    else if (friendsCount >= 100)
        fameBadge = {
            label: "Rising",
            color: "text-cyan-300",
            bg: "bg-cyan-400/10",
            border: "border-cyan-400/20",
        };

    return (
        <>
            <div className="space-y-5 md:space-y-6">
                {/* Social & Share Header Bento (matches AiTab & PrepTab) */}
                <div className="rounded-3xl border border-white/10 bg-linear-to-br from-brand-primary/10 via-card-app/75 to-brand-secondary/8 backdrop-blur-2xl p-5 sm:p-6 relative overflow-hidden shadow-[0_12px_40px_-18px_rgba(0,0,0,0.65)]">
                    <div className="absolute -top-24 -right-24 w-72 h-72 bg-brand-secondary/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="relative z-10 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">
                        <div className="min-w-0">
                            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-brand-primary/20 bg-brand-primary/10 mb-3">
                                <Users size={11} className="text-brand-primary" />
                                <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-brand-primary font-bold">
                                    Social &amp; Share
                                </span>
                            </div>
                            <h2 className="text-2xl md:text-3xl font-display font-bold text-text-app tracking-tight">
                                Profile Presence
                            </h2>
                            <p className="text-xs sm:text-sm text-muted-app mt-1.5 leading-relaxed max-w-xl">
                                Export shareable stat cards, browse public
                                Codeforces blog posts, and manage your friends
                                list.
                            </p>
                        </div>

                        {/* Responsive shadcn-style segmented sub-tabs */}
                        <div className="inline-flex flex-wrap gap-1 p-1 rounded-2xl border border-white/10 bg-white/4 backdrop-blur-md w-full sm:w-auto">
                            {SUB_TABS.map((tab) => {
                                const TabIcon = tab.icon;
                                const isSelected = socialSubTab === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => setSocialSubTab(tab.id)}
                                        className={cn(
                                            "flex-1 sm:flex-initial flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all duration-200 cursor-pointer whitespace-nowrap",
                                            isSelected
                                                ? "bg-white/12 text-text-app border border-white/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                                                : "text-muted-app border border-transparent hover:text-text-app hover:bg-white/6",
                                        )}
                                    >
                                        <TabIcon
                                            size={14}
                                            className={
                                                isSelected
                                                    ? "text-brand-primary"
                                                    : ""
                                            }
                                        />
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Sub-tab Content */}
                {socialSubTab === "cards" && (
                    <div className="min-w-0">
                        <SocialCards
                            user={user}
                            ratingHistory={ratingHistory}
                            submissions={submissions}
                        />
                    </div>
                )}

                {socialSubTab === "friends" &&
                    (isOwnProfile ? (
                        <Card className="p-5 sm:p-7">
                            <div className="relative z-10 space-y-5">
                                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/8">
                                    <div className="flex items-center gap-2.5">
                                        <div className="w-9 h-9 rounded-xl bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center shrink-0">
                                            <Users
                                                size={16}
                                                className="text-brand-primary"
                                            />
                                        </div>
                                        <div>
                                            <h3 className="text-base sm:text-lg font-display font-bold text-text-app leading-tight">
                                                Friends List
                                            </h3>
                                            <p className="text-[11px] text-muted-app/75">
                                                Compare ratings and jump quickly
                                                to friends&apos; profiles
                                            </p>
                                        </div>
                                    </div>
                                    <span className="text-[10px] font-mono font-semibold text-muted-app bg-white/5 border border-white/10 px-2.5 py-1 rounded-full kpi-value">
                                        {friends.length} saved
                                    </span>
                                </div>

                                <form
                                    onSubmit={handleAddFriend}
                                    className="flex flex-col sm:flex-row gap-2.5"
                                >
                                    <input
                                        type="text"
                                        value={friendInput}
                                        onChange={(e) =>
                                            setFriendInput(e.target.value)
                                        }
                                        placeholder="Enter Codeforces handle..."
                                        className="flex-1 min-w-0 bg-white/4 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-text-app placeholder:text-muted-app/50 focus:outline-none focus:border-brand-primary/50 focus:bg-white/6 transition-colors"
                                    />
                                    <Button
                                        type="submit"
                                        variant="primary"
                                        disabled={
                                            !friendInput.trim() ||
                                            isAddingFriend
                                        }
                                        isLoading={isAddingFriend}
                                        className="h-11 rounded-xl px-5 text-xs font-semibold flex items-center justify-center gap-2 shrink-0"
                                    >
                                        <UserPlus size={14} /> Add Friend
                                    </Button>
                                </form>

                                {friendError && (
                                    <p className="text-rose-400 text-xs flex items-center gap-1.5">
                                        <AlertTriangle size={13} />{" "}
                                        {friendError}
                                    </p>
                                )}

                                {isFriendsLoading ? (
                                    <div className="flex justify-center py-12">
                                        <Loader2
                                            size={20}
                                            className="animate-spin text-muted-app"
                                        />
                                    </div>
                                ) : friends.length > 0 ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {friends.map((friend) => (
                                            <div
                                                key={friend}
                                                className="flex items-center justify-between gap-3 p-3.5 bg-white/3 border border-white/8 rounded-xl hover:border-brand-primary/35 hover:bg-white/5 transition-all"
                                            >
                                                <a
                                                    href={`/dashboard/${encodeURIComponent(friend)}`}
                                                    className="flex items-center gap-3 min-w-0 group"
                                                >
                                                    <UserAvatar
                                                        handle={friend}
                                                        className="w-9 h-9 rounded-full border border-white/10 text-xs shrink-0"
                                                    />
                                                    <span className="text-sm font-semibold text-text-app group-hover:text-brand-primary transition-colors truncate">
                                                        {friend}
                                                    </span>
                                                </a>
                                                <div className="flex items-center gap-1 shrink-0">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setCompareFriend(
                                                                friend,
                                                            )
                                                        }
                                                        title="Compare stats"
                                                        aria-label={`Compare with ${friend}`}
                                                        className="p-2 text-muted-app hover:text-brand-secondary hover:bg-brand-secondary/10 rounded-lg transition-colors cursor-pointer"
                                                    >
                                                        <Swords size={15} />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleRemoveFriend(
                                                                friend,
                                                            )
                                                        }
                                                        title="Remove friend"
                                                        aria-label={`Remove ${friend}`}
                                                        className="p-2 text-muted-app hover:text-rose-400 hover:bg-rose-400/10 rounded-lg transition-colors cursor-pointer"
                                                    >
                                                        <Trash2 size={15} />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="rounded-2xl border border-dashed border-white/10 bg-white/2 text-center py-12 px-4">
                                        <Users
                                            size={32}
                                            className="mx-auto text-muted-app/40 mb-3"
                                        />
                                        <p className="text-sm font-medium text-text-app">
                                            No friends added yet
                                        </p>
                                        <p className="text-xs text-muted-app/75 mt-1">
                                            Add a Codeforces handle above to
                                            build your list.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </Card>
                    ) : (
                        <Card className="p-8 sm:p-12 flex flex-col items-center justify-center text-center min-h-[300px]">
                            <div className="relative z-10 flex flex-col items-center">
                                <div className="w-14 h-14 rounded-2xl bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center mb-5">
                                    <Lock
                                        size={24}
                                        className="text-brand-primary"
                                    />
                                </div>
                                <h3 className="text-xl font-display font-bold text-text-app mb-2">
                                    Friends List is Private
                                </h3>
                                <p className="text-sm text-muted-app max-w-sm leading-relaxed">
                                    Sign in with your Codeforces handle from the
                                    homepage to view and manage your own friends
                                    list.
                                </p>
                            </div>
                        </Card>
                    ))}

                {socialSubTab === "stream" && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-6 items-start">
                        {/* Blog Posts Feed */}
                        <div className="lg:col-span-8 min-w-0">
                            <Card className="p-4 sm:p-6">
                                <div className="relative z-10">
                                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-white/8">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-9 h-9 rounded-xl bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center shrink-0">
                                                <Rss
                                                    size={16}
                                                    className="text-brand-primary"
                                                />
                                            </div>
                                            <div>
                                                <h3 className="text-base sm:text-lg font-display font-bold text-text-app leading-tight">
                                                    Blog Posts
                                                </h3>
                                                <p className="text-[11px] text-muted-app/75">
                                                    Public entries published on
                                                    Codeforces
                                                </p>
                                            </div>
                                        </div>
                                        <span className="text-[10px] font-mono font-semibold text-muted-app bg-white/5 border border-white/10 px-2.5 py-1 rounded-full kpi-value">
                                            {safeBlogs.length}{" "}
                                            {safeBlogs.length === 1
                                                ? "post"
                                                : "posts"}
                                        </span>
                                    </div>

                                    {safeBlogs.length > 0 ? (
                                        <div className="space-y-3 max-h-[520px] overflow-y-auto custom-scrollbar pr-1">
                                            {safeBlogs.map((blog: any) => (
                                                <a
                                                    key={blog.id}
                                                    href={`https://codeforces.com/blog/entry/${blog.id}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="block p-4 rounded-xl bg-white/3 border border-white/8 hover:border-brand-primary/35 hover:bg-white/6 transition-all group"
                                                >
                                                    <div className="flex items-center justify-between gap-3 mb-2">
                                                        <span className="text-[11px] font-mono text-muted-app/80">
                                                            {format(
                                                                new Date(
                                                                    blog.creationTimeSeconds *
                                                                        1000,
                                                                ),
                                                                "MMM d, yyyy",
                                                            )}
                                                        </span>
                                                        <div className="flex items-center gap-2 shrink-0">
                                                            <span
                                                                className={cn(
                                                                    "inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-mono font-semibold kpi-value",
                                                                    (blog.rating ||
                                                                        0) >= 0
                                                                        ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                                                                        : "bg-rose-500/10 border-rose-500/20 text-rose-400",
                                                                )}
                                                            >
                                                                <ArrowUp
                                                                    size={10}
                                                                />
                                                                {blog.rating}
                                                            </span>
                                                            <ExternalLink
                                                                size={13}
                                                                className="text-muted-app/45 group-hover:text-brand-primary transition-colors"
                                                            />
                                                        </div>
                                                    </div>

                                                    <h4 className="text-sm font-semibold text-text-app group-hover:text-brand-primary transition-colors wrap-break-word whitespace-normal leading-snug">
                                                        {String(
                                                            blog.title || "",
                                                        ).replace(
                                                            /<\/?[^>]+(>|$)/g,
                                                            "",
                                                        )}
                                                    </h4>

                                                    {Array.isArray(blog.tags) &&
                                                        blog.tags.length >
                                                            0 && (
                                                            <div className="flex flex-wrap items-center gap-1.5 mt-3">
                                                                {blog.tags
                                                                    .slice(0, 5)
                                                                    .map(
                                                                        (
                                                                            tag: string,
                                                                        ) => (
                                                                            <span
                                                                                key={
                                                                                    tag
                                                                                }
                                                                                className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-white/5 text-muted-app/85 border border-white/8"
                                                                            >
                                                                                {
                                                                                    tag
                                                                                }
                                                                            </span>
                                                                        ),
                                                                    )}
                                                            </div>
                                                        )}
                                                </a>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="rounded-2xl border border-dashed border-white/10 bg-white/2 flex flex-col items-center justify-center py-14 px-4 text-center">
                                            <Rss
                                                size={32}
                                                className="text-muted-app/40 mb-3"
                                            />
                                            <p className="text-sm font-medium text-text-app">
                                                No public blog posts yet
                                            </p>
                                            <p className="text-xs text-muted-app/75 mt-1">
                                                This user hasn&apos;t published
                                                any entries on Codeforces.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </Card>
                        </div>

                        {/* Community Stats Sidebar */}
                        <div className="lg:col-span-4 space-y-5 min-w-0">
                            <Card className="p-5 sm:p-6">
                                <div className="relative z-10 space-y-4">
                                    <h3 className="text-xs font-bold text-text-app uppercase tracking-[0.16em] pb-3 border-b border-white/8">
                                        Community Stats
                                    </h3>

                                    <div className="space-y-3">
                                        {/* Contribution */}
                                        <div className="p-4 rounded-xl bg-white/3 border border-white/8 flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <p className="text-[10px] font-semibold text-muted-app/80 uppercase tracking-wider">
                                                    Contribution
                                                </p>
                                                <div className="flex flex-wrap items-center gap-2 mt-1">
                                                    <p className="text-2xl font-display font-bold text-text-app kpi-value leading-none">
                                                        {contribution}
                                                    </p>
                                                    <span
                                                        className={cn(
                                                            "text-[10px] px-2 py-0.5 rounded-full border font-medium",
                                                            karmaBadge.color,
                                                            karmaBadge.bg,
                                                            karmaBadge.border,
                                                        )}
                                                    >
                                                        {karmaBadge.label}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="p-2 bg-brand-primary/10 border border-brand-primary/20 rounded-lg text-brand-primary shrink-0">
                                                <Activity size={15} />
                                            </div>
                                        </div>

                                        {/* Followers */}
                                        <div className="p-4 rounded-xl bg-white/3 border border-white/8 flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <p className="text-[10px] font-semibold text-muted-app/80 uppercase tracking-wider">
                                                    Followers
                                                </p>
                                                <div className="flex flex-wrap items-center gap-2 mt-1">
                                                    <p className="text-2xl font-display font-bold text-text-app kpi-value leading-none">
                                                        {friendsCount.toLocaleString()}
                                                    </p>
                                                    <span
                                                        className={cn(
                                                            "text-[10px] px-2 py-0.5 rounded-full border font-medium",
                                                            fameBadge.color,
                                                            fameBadge.bg,
                                                            fameBadge.border,
                                                        )}
                                                    >
                                                        {fameBadge.label}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400 shrink-0">
                                                <Users size={15} />
                                            </div>
                                        </div>

                                        {/* Blog posts + upvotes */}
                                        <div className="p-4 rounded-xl bg-white/3 border border-white/8 flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <p className="text-[10px] font-semibold text-muted-app/80 uppercase tracking-wider">
                                                    Blog Upvotes
                                                </p>
                                                <div className="flex flex-wrap items-center gap-2 mt-1">
                                                    <p className="text-2xl font-display font-bold text-text-app kpi-value leading-none">
                                                        {totalBlogUpvotes.toLocaleString()}
                                                    </p>
                                                    <span className="text-[10px] px-2 py-0.5 rounded-full border font-medium text-amber-300 bg-amber-400/10 border-amber-400/20 kpi-value">
                                                        {safeBlogs.length}{" "}
                                                        {safeBlogs.length === 1
                                                            ? "post"
                                                            : "posts"}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="p-2 bg-amber-500/10 border border-amber-500/20 rounded-lg text-amber-400 shrink-0">
                                                <Rss size={15} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </Card>

                            <Card className="p-5 sm:p-6">
                                <div className="relative z-10 space-y-3">
                                    <h3 className="text-xs font-bold text-text-app uppercase tracking-[0.16em] pb-3 border-b border-white/8">
                                        Activity Dates
                                    </h3>
                                    <div className="flex items-center justify-between gap-2 py-1.5">
                                        <span className="inline-flex items-center gap-2 text-xs text-muted-app">
                                            <Clock size={13} />
                                            Last Online
                                        </span>
                                        <span className="text-xs font-mono text-text-app font-semibold kpi-value">
                                            {format(
                                                new Date(
                                                    user.lastOnlineTimeSeconds *
                                                        1000,
                                                ),
                                                "MMM d, HH:mm",
                                            )}
                                        </span>
                                    </div>
                                    <div className="h-px bg-white/8" />
                                    <div className="flex items-center justify-between gap-2 py-1.5">
                                        <span className="inline-flex items-center gap-2 text-xs text-muted-app">
                                            <Calendar size={13} />
                                            Member Since
                                        </span>
                                        <span className="text-xs font-mono text-text-app font-semibold kpi-value">
                                            {format(
                                                new Date(
                                                    user.registrationTimeSeconds *
                                                        1000,
                                                ),
                                                "MMM d, yyyy",
                                            )}
                                        </span>
                                    </div>
                                </div>
                            </Card>
                        </div>
                    </div>
                )}
            </div>

            <CompareModal
                isOpen={!!compareFriend}
                onClose={() => setCompareFriend(null)}
                myHandle={userHandle || user.handle}
                friendHandle={compareFriend || ""}
            />
        </>
    );
}

export const SocialTab = React.memo(SocialTabImpl);
