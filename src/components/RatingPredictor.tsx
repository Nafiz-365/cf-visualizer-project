import React, { useState, useEffect } from "react";
import { Card } from "./ui/Card";
import { Button } from "./ui/Button";
import { UserAvatar } from "./ui/UserAvatar";
import { CodeforcesService } from "../services/codeforces";
import { RatingChange, User } from "../types";
import { motion, AnimatePresence } from "motion/react";
import {
    TrendingUp,
    Users,
    AlertCircle,
    Sparkles,
    ArrowRight,
    ChevronDown,
    Info,
} from "lucide-react";
import { cn } from "../lib/utils";

interface RatingPredictorProps {
    currentUser: User;
    ratingHistory: RatingChange[];
}

interface ParticipantResult {
    handle: string;
    avatar?: string;
    oldRating: number;
    newRating: number;
    delta: number;
    rank: number;
    isEstimatedRank?: boolean;
    status: "positive" | "negative" | "neutral";
}

function RatingPredictorImpl({
    currentUser,
    ratingHistory,
}: RatingPredictorProps) {
    const [contestId, setContestId] = useState<string>("");
    const [rank, setRank] = useState<string>("");
    const [selectedHistoryContest, setSelectedHistoryContest] =
        useState<string>("");

    const [friendHandle, setFriendHandle] = useState<string>("");
    const [friendRank, setFriendRank] = useState<string>("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [friendWarning, setFriendWarning] = useState<string | null>(null);
    const [predictionResult, setPredictionResult] = useState<{
        contestName: string;
        totalParticipants: number;
        user: ParticipantResult;
        friend?: ParticipantResult;
    } | null>(null);

    useEffect(() => {
        if (selectedHistoryContest) {
            const hist = ratingHistory.find(
                (h) => h.contestId.toString() === selectedHistoryContest,
            );
            if (hist) {
                setContestId(hist.contestId.toString());
                setRank(hist.rank.toString());
            }
        }
    }, [selectedHistoryContest, ratingHistory]);

    const handlePredict = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!contestId.trim() || !rank.trim()) {
            setError("Please enter both a contest ID and your rank.");
            return;
        }

        setLoading(true);
        setError(null);
        setFriendWarning(null);

        try {
            const parsedContestId = parseInt(contestId, 10);
            const parsedRank = parseInt(rank, 10);

            if (
                isNaN(parsedContestId) ||
                isNaN(parsedRank) ||
                parsedContestId <= 0 ||
                parsedRank <= 0
            ) {
                throw new Error(
                    "Contest ID and rank must be positive numbers.",
                );
            }

            let contestName = `Codeforces Contest #${parsedContestId}`;
            let totalParticipants = 8500;

            try {
                const standings = await CodeforcesService.getContestStandings(
                    parsedContestId,
                    1,
                    1,
                );
                contestName = standings.contest.name;
                totalParticipants = standings.contest.id > 1500 ? 12000 : 8000;
            } catch (err) {
                console.warn(
                    "Could not fetch standings, using estimation",
                    err,
                );
            }

            const calculateDelta = (
                preRating: number,
                actualRank: number,
                total: number,
            ) => {
                const safeRank = Math.max(1, actualRank);
                const expectedRank =
                    total / (1 + Math.pow(10, (preRating - 1200) / 400));
                const K = preRating > 2200 ? 15 : preRating > 1800 ? 25 : 35;

                let rawDelta = Math.log10(expectedRank / safeRank) * K * 4.5;
                if (rawDelta > 300) rawDelta = 300;
                if (rawDelta < -300) rawDelta = -300;
                return Math.round(rawDelta);
            };

            const getStatus = (d: number): "positive" | "negative" | "neutral" =>
                d > 0 ? "positive" : d < 0 ? "negative" : "neutral";

            const userPreRating = currentUser.rating || 1200;
            const userDelta = calculateDelta(
                userPreRating,
                parsedRank,
                totalParticipants,
            );

            let friendResult: ParticipantResult | undefined;

            if (friendHandle.trim()) {
                try {
                    const friend = await CodeforcesService.getUserInfo(
                        friendHandle.trim(),
                    );
                    const parsedFriendRank = friendRank.trim()
                        ? parseInt(friendRank, 10)
                        : NaN;
                    const hasValidFriendRank =
                        !isNaN(parsedFriendRank) && parsedFriendRank > 0;
                    const fRank = hasValidFriendRank
                        ? parsedFriendRank
                        : Math.max(
                              1,
                              Math.round(
                                  parsedRank *
                                      (1 + (Math.random() * 0.4 - 0.2)),
                              ),
                          );
                    const friendPreRating = friend.rating || 1200;
                    const fDelta = calculateDelta(
                        friendPreRating,
                        fRank,
                        totalParticipants,
                    );

                    friendResult = {
                        handle: friend.handle,
                        avatar: friend.avatar,
                        oldRating: friendPreRating,
                        newRating: Math.max(0, friendPreRating + fDelta),
                        delta: fDelta,
                        rank: fRank,
                        isEstimatedRank: !hasValidFriendRank,
                        status: getStatus(fDelta),
                    };
                } catch (friendErr) {
                    console.warn("Could not fetch friend user:", friendErr);
                    setFriendWarning(
                        `Could not find "${friendHandle.trim()}" on Codeforces. Showing your estimate only.`,
                    );
                }
            }

            setPredictionResult({
                contestName,
                totalParticipants,
                user: {
                    handle: currentUser.handle,
                    avatar: currentUser.avatar,
                    oldRating: userPreRating,
                    newRating: Math.max(0, userPreRating + userDelta),
                    delta: userDelta,
                    rank: parsedRank,
                    status: getStatus(userDelta),
                },
                friend: friendResult,
            });
        } catch (err: any) {
            setError(err.message || "Failed to calculate rating prediction.");
        } finally {
            setLoading(false);
        }
    };

    const renderResultCard = (
        participant: ParticipantResult,
        accent: "primary" | "secondary",
        isYou: boolean,
    ) => {
        const statusLabel =
            participant.status === "positive"
                ? "Gained"
                : participant.status === "negative"
                  ? "Dropped"
                  : "Unchanged";
        const statusClass =
            participant.status === "positive"
                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                : participant.status === "negative"
                  ? "bg-rose-500/10 text-rose-400 border-rose-500/20"
                  : "bg-white/5 text-muted-app border-white/10";
        const deltaColor =
            participant.status === "positive"
                ? "text-emerald-400"
                : participant.status === "negative"
                  ? "text-rose-400"
                  : "text-text-app";

        return (
            <div
                className={cn(
                    "p-5 rounded-2xl border flex flex-col justify-between gap-4 min-w-0",
                    accent === "primary"
                        ? "bg-brand-primary/6 border-brand-primary/20"
                        : "bg-brand-secondary/6 border-brand-secondary/20",
                )}
            >
                <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                            <UserAvatar
                                src={participant.avatar}
                                handle={participant.handle}
                                className="w-8 h-8 rounded-full border border-white/15 text-[11px] shrink-0"
                            />
                            <div className="min-w-0">
                                <p className="text-sm font-semibold text-text-app truncate leading-tight">
                                    {participant.handle}
                                </p>
                                {isYou && (
                                    <p className="text-[10px] text-brand-primary font-medium">
                                        You
                                    </p>
                                )}
                            </div>
                        </div>
                        <span className="text-[10px] font-mono font-semibold text-muted-app bg-white/6 border border-white/10 px-2 py-0.5 rounded-md shrink-0 kpi-value">
                            {participant.isEstimatedRank ? "~" : ""}#
                            {participant.rank.toLocaleString()}
                        </span>
                    </div>

                    <div className="flex items-baseline gap-2">
                        <span
                            className={cn(
                                "text-3xl sm:text-4xl font-display font-bold kpi-value leading-none",
                                deltaColor,
                            )}
                        >
                            {participant.delta > 0 ? "+" : ""}
                            {participant.delta}
                        </span>
                        <span className="text-xs font-medium text-muted-app">
                            est. change
                        </span>
                    </div>
                </div>

                <div className="pt-3.5 border-t border-white/8 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-wider text-muted-app/75 font-semibold">
                            Rating Shift
                        </p>
                        <p className="text-xs font-mono font-semibold text-text-app mt-0.5 kpi-value flex items-center gap-1.5">
                            <span>{participant.oldRating}</span>
                            <ArrowRight
                                size={11}
                                className="text-muted-app shrink-0"
                            />
                            <span>{participant.newRating}</span>
                        </p>
                    </div>
                    <span
                        className={cn(
                            "text-[10px] font-semibold px-2.5 py-0.5 rounded-full border shrink-0",
                            statusClass,
                        )}
                    >
                        {statusLabel}
                    </span>
                </div>
            </div>
        );
    };

    return (
        <div className="space-y-5 md:space-y-6">
            {/* Header Bento (matches Overview / AI / Prep / Social / Contest Analyzer) */}
            <div className="rounded-3xl border border-white/10 bg-linear-to-br from-brand-primary/10 via-card-app/75 to-brand-secondary/8 backdrop-blur-2xl p-5 sm:p-6 relative overflow-hidden shadow-[0_12px_40px_-18px_rgba(0,0,0,0.65)]">
                <div className="absolute -top-24 -right-24 w-72 h-72 bg-brand-primary/10 rounded-full blur-3xl pointer-events-none" />
                <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="min-w-0">
                        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-brand-primary/20 bg-brand-primary/10 mb-3">
                            <TrendingUp
                                size={11}
                                className="text-brand-primary"
                            />
                            <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-brand-primary font-bold">
                                Rating Predictor
                            </span>
                        </div>
                        <h2 className="text-2xl md:text-3xl font-display font-bold text-text-app tracking-tight">
                            Estimate Your Rating Change
                        </h2>
                        <p className="text-xs sm:text-sm text-muted-app mt-1.5 leading-relaxed max-w-2xl">
                            Enter a contest ID and rank to get an approximate
                            rating delta — or compare head-to-head with a friend
                            from the same round.
                        </p>
                    </div>
                    <div className="self-start md:self-auto inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/4 px-4 py-2.5 shrink-0">
                        <span className="text-[10px] uppercase tracking-wider font-semibold text-muted-app/75">
                            Current Rating
                        </span>
                        <span className="text-sm font-mono font-bold text-text-app kpi-value">
                            {currentUser.rating ?? "Unrated"}
                        </span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-6 items-start">
                {/* Predictor Form */}
                <div className="lg:col-span-5 min-w-0">
                    <Card className="p-5 sm:p-6">
                        <div className="relative z-10 space-y-5">
                            <div className="flex items-center gap-2.5 pb-4 border-b border-white/8">
                                <div className="w-8 h-8 rounded-lg bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center text-brand-primary shrink-0">
                                    <Sparkles size={15} />
                                </div>
                                <h3 className="text-sm font-display font-bold text-text-app">
                                    Contest Details
                                </h3>
                            </div>

                            {ratingHistory.length > 0 && (
                                <div className="space-y-1.5">
                                    <label
                                        htmlFor="recent-contest"
                                        className="text-[10px] uppercase tracking-wider font-bold text-muted-app/80 block"
                                    >
                                        Fill from Recent Contest
                                    </label>
                                    <div className="relative">
                                        <select
                                            id="recent-contest"
                                            value={selectedHistoryContest}
                                            onChange={(e) =>
                                                setSelectedHistoryContest(
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full bg-white/4 border border-white/10 hover:border-white/20 focus:border-brand-primary/50 rounded-xl py-2.5 pl-3.5 pr-9 outline-none text-xs sm:text-sm text-text-app appearance-none transition-colors cursor-pointer"
                                        >
                                            <option
                                                value=""
                                                className="bg-bg-app"
                                            >
                                                Select a past contest…
                                            </option>
                                            {ratingHistory
                                                .slice(-8)
                                                .reverse()
                                                .map((hist) => (
                                                    <option
                                                        key={hist.contestId}
                                                        value={hist.contestId}
                                                        className="bg-bg-app"
                                                    >
                                                        {hist.contestName.length >
                                                        34
                                                            ? `${hist.contestName.slice(0, 34)}…`
                                                            : hist.contestName}{" "}
                                                        (#{hist.rank})
                                                    </option>
                                                ))}
                                        </select>
                                        <ChevronDown
                                            size={15}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-muted-app"
                                        />
                                    </div>
                                </div>
                            )}

                            <form onSubmit={handlePredict} className="space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                    <div className="space-y-1.5">
                                        <label
                                            htmlFor="contest-id"
                                            className="text-[10px] uppercase tracking-wider font-bold text-muted-app/80 block"
                                        >
                                            Contest ID
                                        </label>
                                        <input
                                            id="contest-id"
                                            type="number"
                                            min="1"
                                            value={contestId}
                                            onChange={(e) =>
                                                setContestId(e.target.value)
                                            }
                                            placeholder="e.g. 1950"
                                            className="w-full bg-white/4 border border-white/10 rounded-xl py-2.5 px-3.5 outline-none focus:border-brand-primary/50 focus:bg-white/6 transition-colors text-sm text-text-app font-mono placeholder:text-muted-app/45"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label
                                            htmlFor="user-rank"
                                            className="text-[10px] uppercase tracking-wider font-bold text-muted-app/80 block"
                                        >
                                            Your Rank
                                        </label>
                                        <input
                                            id="user-rank"
                                            type="number"
                                            min="1"
                                            value={rank}
                                            onChange={(e) =>
                                                setRank(e.target.value)
                                            }
                                            placeholder="e.g. 420"
                                            className="w-full bg-white/4 border border-white/10 rounded-xl py-2.5 px-3.5 outline-none focus:border-brand-primary/50 focus:bg-white/6 transition-colors text-sm text-text-app font-mono placeholder:text-muted-app/45"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-white/8 space-y-3.5">
                                    <div className="flex items-center gap-2">
                                        <Users
                                            size={14}
                                            className="text-brand-secondary"
                                        />
                                        <h4 className="text-[10px] uppercase tracking-[0.16em] font-bold text-brand-secondary">
                                            Compare with a Friend (Optional)
                                        </h4>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                        <div className="space-y-1.5">
                                            <label
                                                htmlFor="friend-handle"
                                                className="text-[10px] uppercase tracking-wider font-bold text-muted-app/80 block"
                                            >
                                                Friend&apos;s Handle
                                            </label>
                                            <input
                                                id="friend-handle"
                                                type="text"
                                                value={friendHandle}
                                                onChange={(e) =>
                                                    setFriendHandle(
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="e.g. tourist"
                                                className="w-full bg-white/4 border border-white/10 rounded-xl py-2.5 px-3.5 outline-none focus:border-brand-secondary/50 focus:bg-white/6 transition-colors text-sm text-text-app placeholder:text-muted-app/45"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label
                                                htmlFor="friend-rank"
                                                className="text-[10px] uppercase tracking-wider font-bold text-muted-app/80 block"
                                            >
                                                Friend&apos;s Rank
                                            </label>
                                            <input
                                                id="friend-rank"
                                                type="number"
                                                min="1"
                                                value={friendRank}
                                                onChange={(e) =>
                                                    setFriendRank(
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Optional"
                                                className="w-full bg-white/4 border border-white/10 rounded-xl py-2.5 px-3.5 outline-none focus:border-brand-secondary/50 focus:bg-white/6 transition-colors text-sm text-text-app font-mono placeholder:text-muted-app/45"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full h-11 rounded-xl text-xs font-semibold tracking-wide mt-2"
                                    isLoading={loading}
                                >
                                    Predict Rating Change
                                </Button>

                                {error && (
                                    <div className="flex items-center gap-2 text-rose-400 text-xs pt-1">
                                        <AlertCircle
                                            size={14}
                                            className="shrink-0"
                                        />
                                        <span>{error}</span>
                                    </div>
                                )}
                            </form>
                        </div>
                    </Card>
                </div>

                {/* Prediction Results */}
                <div className="lg:col-span-7 min-w-0">
                    <AnimatePresence mode="wait">
                        {predictionResult ? (
                            <motion.div
                                key={`${predictionResult.contestName}-${predictionResult.user.rank}`}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.25 }}
                            >
                                <Card className="p-5 sm:p-6">
                                    <div className="relative z-10 space-y-5">
                                        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-white/8">
                                            <div className="min-w-0">
                                                <p className="text-[10px] uppercase tracking-[0.16em] font-bold text-brand-primary">
                                                    Estimated Result
                                                </p>
                                                <h3 className="text-base sm:text-lg font-display font-bold text-text-app mt-1 wrap-break-word leading-snug">
                                                    {predictionResult.contestName}
                                                </h3>
                                            </div>
                                            <span className="text-[10px] font-mono font-semibold text-muted-app bg-white/5 border border-white/10 px-2.5 py-1 rounded-full shrink-0 kpi-value">
                                                ~
                                                {predictionResult.totalParticipants.toLocaleString()}{" "}
                                                pool
                                            </span>
                                        </div>

                                        {friendWarning && (
                                            <div className="flex items-start gap-2 rounded-xl border border-amber-500/20 bg-amber-500/8 px-3.5 py-2.5 text-xs text-amber-300">
                                                <AlertCircle
                                                    size={14}
                                                    className="shrink-0 mt-0.5"
                                                />
                                                <span>{friendWarning}</span>
                                            </div>
                                        )}

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            {renderResultCard(
                                                predictionResult.user,
                                                "primary",
                                                true,
                                            )}

                                            {predictionResult.friend ? (
                                                renderResultCard(
                                                    predictionResult.friend,
                                                    "secondary",
                                                    false,
                                                )
                                            ) : (
                                                <div className="rounded-2xl border border-dashed border-white/10 bg-white/2 p-6 flex flex-col items-center justify-center text-center min-h-[160px]">
                                                    <Users
                                                        size={24}
                                                        className="text-muted-app/45 mb-2"
                                                    />
                                                    <p className="text-xs font-semibold text-muted-app">
                                                        No friend compared
                                                    </p>
                                                    <p className="text-[11px] text-muted-app/65 max-w-44 mt-1 leading-relaxed">
                                                        Add a friend&apos;s
                                                        handle on the left to
                                                        compare side-by-side.
                                                    </p>
                                                </div>
                                            )}
                                        </div>

                                        {predictionResult.friend && (
                                            <div className="p-4 rounded-xl bg-white/3 border border-white/8 flex items-start gap-3">
                                                <Sparkles
                                                    size={15}
                                                    className="text-brand-primary mt-0.5 shrink-0"
                                                />
                                                <div className="min-w-0">
                                                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-app mb-1">
                                                        Head-to-Head Summary
                                                    </p>
                                                    <p className="text-xs text-muted-app leading-relaxed">
                                                        {predictionResult.user
                                                            .rank <
                                                        predictionResult.friend
                                                            .rank ? (
                                                            <>
                                                                You finished{" "}
                                                                <strong className="text-text-app kpi-value">
                                                                    {(
                                                                        predictionResult
                                                                            .friend
                                                                            .rank -
                                                                        predictionResult
                                                                            .user
                                                                            .rank
                                                                    ).toLocaleString()}
                                                                </strong>{" "}
                                                                places ahead of{" "}
                                                                <strong className="text-text-app">
                                                                    {
                                                                        predictionResult
                                                                            .friend
                                                                            .handle
                                                                    }
                                                                </strong>
                                                                .
                                                            </>
                                                        ) : predictionResult
                                                              .user.rank ===
                                                          predictionResult
                                                              .friend.rank ? (
                                                            <>
                                                                Dead heat — you
                                                                and{" "}
                                                                <strong className="text-text-app">
                                                                    {
                                                                        predictionResult
                                                                            .friend
                                                                            .handle
                                                                    }
                                                                </strong>{" "}
                                                                finished at the
                                                                same rank (#
                                                                {predictionResult.user.rank.toLocaleString()}
                                                                ).
                                                            </>
                                                        ) : (
                                                            <>
                                                                <strong className="text-text-app">
                                                                    {
                                                                        predictionResult
                                                                            .friend
                                                                            .handle
                                                                    }
                                                                </strong>{" "}
                                                                finished{" "}
                                                                <strong className="text-text-app kpi-value">
                                                                    {(
                                                                        predictionResult
                                                                            .user
                                                                            .rank -
                                                                        predictionResult
                                                                            .friend
                                                                            .rank
                                                                    ).toLocaleString()}
                                                                </strong>{" "}
                                                                places ahead in
                                                                this round.
                                                            </>
                                                        )}
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        <div className="flex items-start gap-2 text-[11px] text-muted-app/75">
                                            <Info
                                                size={13}
                                                className="shrink-0 mt-0.5"
                                            />
                                            <span>
                                                Approximate estimate only —
                                                official Codeforces rating
                                                changes depend on the full
                                                standings and rating seed.
                                            </span>
                                        </div>
                                    </div>
                                </Card>
                            </motion.div>
                        ) : (
                            <Card className="p-10 sm:p-14 flex flex-col items-center justify-center text-center min-h-[360px]">
                                <div className="relative z-10 flex flex-col items-center">
                                    <div className="w-14 h-14 rounded-2xl bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center mb-4">
                                        <TrendingUp
                                            size={24}
                                            className="text-brand-primary"
                                        />
                                    </div>
                                    <h3 className="text-base font-display font-bold text-text-app mb-1.5">
                                        Ready to predict
                                    </h3>
                                    <p className="text-xs sm:text-sm text-muted-app max-w-sm leading-relaxed">
                                        Enter a contest ID and rank (or pick a
                                        past round) and click{" "}
                                        <span className="text-text-app font-medium">
                                            Predict Rating Change
                                        </span>
                                        .
                                    </p>
                                </div>
                            </Card>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}

export const RatingPredictor = React.memo(RatingPredictorImpl);
