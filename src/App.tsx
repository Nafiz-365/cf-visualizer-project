import React, { lazy, Suspense } from "react";
import {
    BrowserRouter as Router,
    Routes,
    Route,
    Link,
    useLocation,
} from "react-router-dom";
import { motion } from "motion/react";
import { Users, Search, Sun, Moon, Trophy } from "lucide-react";
import { cn } from "./lib/utils";
import { ThemeProvider, useTheme } from "./contexts/ThemeContext";
import { AuthProvider } from "./contexts/AuthContext";
import { ErrorBoundary } from "./components/ErrorBoundary";

const LandingPage = lazy(() =>
    import("./components/LandingPage").then(({ LandingPage }) => ({
        default: LandingPage,
    })),
);
const Dashboard = lazy(() =>
    import("./components/Dashboard").then(({ Dashboard }) => ({
        default: Dashboard,
    })),
);
const Compare = lazy(() =>
    import("./components/Compare").then(({ Compare }) => ({
        default: Compare,
    })),
);
const Leaderboards = lazy(() =>
    import("./components/Leaderboards").then(({ Leaderboards }) => ({
        default: Leaderboards,
    })),
);

function Navbar() {
    const location = useLocation();
    const isActive = (path: string) => location.pathname === path;
    const isDashboard = location.pathname.startsWith("/dashboard");
    const { theme, toggleTheme } = useTheme();

    return (
        <div
            className={cn(
                "fixed bottom-5 md:bottom-auto md:top-6 left-1/2 -translate-x-1/2 z-50 w-auto max-w-[calc(100%-1.5rem)]",
                isDashboard && "md:hidden",
            )}
        >
            <nav className="nav-pill flex items-center gap-1 p-1.5 rounded-full">
                <NavLink
                    to="/"
                    active={isActive("/")}
                    icon={Search}
                    label="Search"
                />
                <NavLink
                    to="/leaderboards"
                    active={isActive("/leaderboards")}
                    icon={Trophy}
                    label="Elite"
                />
                <NavLink
                    to="/compare"
                    active={isActive("/compare")}
                    icon={Users}
                    label="Compare"
                />

                <div className="nav-divider h-4 w-px mx-1 shrink-0" />

                <button
                    onClick={toggleTheme}
                    className="nav-theme-btn p-2 rounded-full transition-all duration-200 shrink-0 cursor-pointer"
                    aria-label="Toggle theme"
                    title={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
                >
                    {theme === "light" ? (
                        <Moon size={15} className="transition-transform duration-300 hover:-rotate-12" />
                    ) : (
                        <Sun size={15} className="transition-transform duration-300 hover:rotate-45" />
                    )}
                </button>
            </nav>
        </div>
    );
}

function NavLink({ to, active, icon: Icon, label }: any) {
    return (
        <Link
            to={to}
            className={cn(
                "relative flex items-center justify-center py-2 px-3.5 md:px-4 rounded-full",
                "text-xs font-medium tracking-wide transition-colors duration-200",
                active
                    ? "text-text-app font-semibold"
                    : "text-muted-app hover:text-text-app",
            )}
        >
            {active && (
                <motion.span
                    layoutId="navActiveIndicator"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="nav-active-pill absolute inset-0 rounded-full -z-10"
                />
            )}
            <Icon
                size={14}
                className={cn(
                    "shrink-0 transition-colors",
                    active && "text-brand-primary",
                )}
            />
            <span
                className={cn(
                    "overflow-hidden transition-all duration-200 whitespace-nowrap",
                    active
                        ? "w-auto opacity-100 ml-2 max-w-24"
                        : "w-0 opacity-0 max-w-0 md:w-auto md:opacity-100 md:ml-2 md:max-w-24",
                )}
            >
                {label}
            </span>
        </Link>
    );
}

function App() {
    return (
        <AuthProvider>
            <ThemeProvider>
                <Router>
                    <div
                        className="min-h-screen font-sans relative overflow-hidden"
                        style={{
                            background: "var(--bg-app)",
                            color: "var(--text-main)",
                        }}
                    >
                        {/* Subtle grid */}
                        <div className="fixed inset-0 z-0 pointer-events-none bg-grid opacity-100" />

                        {/* Atmospheric Glows */}
                        <div
                            className="fixed top-[-15%] right-[-10%] w-[55%] h-[55%] rounded-full pointer-events-none z-0"
                            style={{
                                background:
                                    "radial-gradient(ellipse, rgba(79,142,247,0.07) 0%, transparent 70%)",
                                filter: "blur(60px)",
                            }}
                        />
                        <div
                            className="fixed bottom-[-15%] left-[-10%] w-[55%] h-[55%] rounded-full pointer-events-none z-0"
                            style={{
                                background:
                                    "radial-gradient(ellipse, rgba(157,110,245,0.07) 0%, transparent 70%)",
                                filter: "blur(60px)",
                            }}
                        />
                        <div
                            className="fixed top-[40%] left-[40%] w-[30%] h-[30%] rounded-full pointer-events-none z-0"
                            style={{
                                background:
                                    "radial-gradient(ellipse, rgba(14,207,207,0.04) 0%, transparent 70%)",
                                filter: "blur(80px)",
                            }}
                        />

                        <div className="relative z-10">
                            <ErrorBoundary>
                                <Suspense
                                    fallback={
                                        <div className="min-h-screen flex flex-col items-center justify-center gap-4">
                                            <div className="w-8 h-8 rounded-full border-2 border-transparent animate-spin"
                                                style={{ borderTopColor: "var(--brand-primary)", borderRightColor: "var(--brand-primary)" }} />
                                            <p className="text-xs font-mono tracking-widest uppercase opacity-40"
                                                style={{ color: "var(--text-muted)" }}>Loading...</p>
                                        </div>
                                    }
                                >
                                    <Routes>
                                        <Route
                                            path="/"
                                            element={<LandingPage />}
                                        />
                                        <Route
                                            path="/dashboard/:handle"
                                            element={<Dashboard />}
                                        />
                                        <Route
                                            path="/compare"
                                            element={<Compare />}
                                        />
                                        <Route
                                            path="/leaderboards"
                                            element={<Leaderboards />}
                                        />
                                    </Routes>
                                </Suspense>
                            </ErrorBoundary>
                            <Navbar />

                            {/* Global floating footer badge */}
                            <div className="fixed bottom-20 md:bottom-4 right-4 z-40 pointer-events-none">
                                <div
                                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-overline opacity-30 hover:opacity-70 transition-opacity pointer-events-auto"
                                    style={{
                                        background: "var(--bg-card)",
                                        border: "1px solid var(--glass-border)",
                                        backdropFilter: "blur(12px)",
                                        color: "var(--text-muted)",
                                    }}
                                >
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                                    CF API
                                </div>
                            </div>
                        </div>
                    </div>
                </Router>
            </ThemeProvider>
        </AuthProvider>
    );
}

export default App;
