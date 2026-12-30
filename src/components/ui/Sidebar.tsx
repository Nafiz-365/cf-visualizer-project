import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";
import { PanelLeft } from "lucide-react";
import { cn } from "../../lib/utils";

const SIDEBAR_STORAGE_KEY = "cf_sidebar_open";

interface SidebarContextValue {
    open: boolean;
    setOpen: (open: boolean) => void;
    toggleSidebar: () => void;
    state: "expanded" | "collapsed";
}

const SidebarContext = createContext<SidebarContextValue | null>(null);

export function useSidebar() {
    const context = useContext(SidebarContext);
    if (!context) {
        throw new Error("useSidebar must be used within a SidebarProvider.");
    }
    return context;
}

export function SidebarProvider({
    defaultOpen = true,
    children,
    className,
}: {
    defaultOpen?: boolean;
    children: React.ReactNode;
    className?: string;
}) {
    const [open, setOpenState] = useState<boolean>(() => {
        try {
            const saved = localStorage.getItem(SIDEBAR_STORAGE_KEY);
            if (saved === "true") return true;
            if (saved === "false") return false;
        } catch {}
        return defaultOpen;
    });

    const setOpen = useCallback((value: boolean) => {
        setOpenState(value);
        try {
            localStorage.setItem(SIDEBAR_STORAGE_KEY, String(value));
        } catch {}
    }, []);

    const toggleSidebar = useCallback(() => {
        setOpenState((prev) => {
            const next = !prev;
            try {
                localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
            } catch {}
            return next;
        });
    }, []);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (
                event.key.toLowerCase() === "b" &&
                (event.metaKey || event.ctrlKey)
            ) {
                event.preventDefault();
                toggleSidebar();
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [toggleSidebar]);

    const value = useMemo<SidebarContextValue>(
        () => ({
            open,
            setOpen,
            toggleSidebar,
            state: open ? "expanded" : "collapsed",
        }),
        [open, setOpen, toggleSidebar],
    );

    return (
        <SidebarContext.Provider value={value}>
            <div
                data-sidebar-state={value.state}
                className={cn("group/sidebar-wrapper flex min-h-screen w-full relative", className)}
            >
                {children}
            </div>
        </SidebarContext.Provider>
    );
}

export function Sidebar({
    children,
    className,
}: {
    children: React.ReactNode;
    className?: string;
}) {
    const { open, state } = useSidebar();

    return (
        <aside
            data-sidebar="sidebar"
            data-state={state}
            className={cn(
                "hidden md:flex flex-col fixed left-0 top-0 h-screen z-50",
                "border-r border-white/10 bg-bg-app/85 backdrop-blur-2xl",
                "shadow-[1px_0_0_rgba(255,255,255,0.03)]",
                "transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                open ? "w-64" : "w-16",
                className,
            )}
        >
            {children}
        </aside>
    );
}

export function SidebarHeader({
    children,
    className,
}: {
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <div
            data-sidebar="header"
            className={cn(
                "flex flex-col gap-2 px-3 py-4 border-b border-white/8 shrink-0",
                className,
            )}
        >
            {children}
        </div>
    );
}

export function SidebarContent({
    children,
    className,
}: {
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <div
            data-sidebar="content"
            className={cn(
                "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overflow-x-hidden px-2.5 py-4 custom-scrollbar",
                className,
            )}
        >
            {children}
        </div>
    );
}

export function SidebarGroup({
    children,
    className,
}: {
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <div
            data-sidebar="group"
            className={cn("relative flex w-full min-w-0 flex-col", className)}
        >
            {children}
        </div>
    );
}

export function SidebarGroupLabel({
    children,
    className,
}: {
    children: React.ReactNode;
    className?: string;
}) {
    const { open } = useSidebar();
    if (!open) return <div className="h-px mx-2 my-1 bg-white/8" />;
    return (
        <div
            data-sidebar="group-label"
            className={cn(
                "flex h-7 shrink-0 items-center px-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-muted-app/65 select-none",
                className,
            )}
        >
            {children}
        </div>
    );
}

export function SidebarGroupContent({
    children,
    className,
}: {
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <div data-sidebar="group-content" className={cn("w-full", className)}>
            {children}
        </div>
    );
}

export function SidebarMenu({
    children,
    className,
}: {
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <ul
            data-sidebar="menu"
            className={cn("flex w-full min-w-0 flex-col gap-1", className)}
        >
            {children}
        </ul>
    );
}

export function SidebarMenuItem({
    children,
    className,
}: {
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <li
            data-sidebar="menu-item"
            className={cn("group/menu-item relative", className)}
        >
            {children}
        </li>
    );
}

interface SidebarMenuButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    isActive?: boolean;
    tooltip?: string;
}

export function SidebarMenuButton({
    isActive = false,
    tooltip,
    className,
    children,
    ...props
}: SidebarMenuButtonProps) {
    const { open } = useSidebar();

    return (
        <button
            data-sidebar="menu-button"
            data-active={isActive}
            title={!open ? tooltip : undefined}
            className={cn(
                "peer/menu-button relative flex w-full items-center gap-2.5 overflow-hidden rounded-lg px-2.5 py-2 text-left text-[13px] outline-none transition-all duration-150 cursor-pointer",
                "focus-visible:ring-2 focus-visible:ring-brand-primary/50",
                !open && "justify-center px-0",
                isActive
                    ? "bg-white/10 text-text-app font-medium border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                    : "text-muted-app border border-transparent hover:bg-white/6 hover:text-text-app font-normal",
                className,
            )}
            {...props}
        >
            {children}
        </button>
    );
}

export function SidebarFooter({
    children,
    className,
}: {
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <div
            data-sidebar="footer"
            className={cn(
                "flex flex-col gap-2 p-2.5 border-t border-white/8 mt-auto shrink-0",
                className,
            )}
        >
            {children}
        </div>
    );
}

export function SidebarTrigger({
    className,
    ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
    const { toggleSidebar, open } = useSidebar();

    return (
        <button
            type="button"
            data-sidebar="trigger"
            onClick={toggleSidebar}
            aria-label={open ? "Collapse sidebar" : "Expand sidebar"}
            title={open ? "Collapse sidebar (Ctrl+B)" : "Expand sidebar (Ctrl+B)"}
            className={cn(
                "hidden md:inline-flex items-center justify-center h-8 w-8 rounded-lg border border-white/8 bg-white/4 text-muted-app hover:text-text-app hover:bg-white/10 hover:border-white/15 transition-colors cursor-pointer shrink-0",
                className,
            )}
            {...props}
        >
            <PanelLeft size={16} />
        </button>
    );
}

export function SidebarRail({ className }: { className?: string }) {
    const { toggleSidebar } = useSidebar();

    return (
        <button
            type="button"
            data-sidebar="rail"
            aria-label="Toggle Sidebar"
            tabIndex={-1}
            onClick={toggleSidebar}
            title="Toggle Sidebar (Ctrl+B)"
            className={cn(
                "hidden md:block absolute inset-y-0 -right-1.5 z-50 w-3 cursor-ew-resize",
                "after:absolute after:inset-y-0 after:left-1/2 after:w-px after:-translate-x-1/2 after:transition-colors hover:after:bg-brand-primary/60",
                className,
            )}
        />
    );
}

export function SidebarInset({
    children,
    className,
}: {
    children: React.ReactNode;
    className?: string;
}) {
    const { open } = useSidebar();

    return (
        <main
            data-sidebar="inset"
            className={cn(
                "flex-1 min-w-0 ml-0 overflow-y-auto custom-scrollbar relative transition-[margin] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                open ? "md:ml-64" : "md:ml-16",
                className,
            )}
        >
            {children}
        </main>
    );
}
