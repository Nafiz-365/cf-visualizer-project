import React, { useEffect, useState } from "react";
import { cn } from "../../lib/utils";

interface UserAvatarProps {
    src?: string | null;
    handle: string;
    className?: string;
    fallbackClassName?: string;
    style?: React.CSSProperties;
}

/**
 * shadcn/ui-style Avatar with automatic initials fallback when an external
 * Codeforces avatar URL fails to load or is blocked by hotlink/network rules.
 */
export function UserAvatar({
    src,
    handle,
    className,
    fallbackClassName,
    style,
}: UserAvatarProps) {
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        setFailed(false);
    }, [src]);

    const initials = (handle || "?").slice(0, 2).toUpperCase();

    if (src && !failed) {
        return (
            <img
                src={src}
                alt={handle}
                referrerPolicy="no-referrer"
                onError={() => setFailed(true)}
                className={cn("object-cover", className)}
                style={style}
            />
        );
    }

    return (
        <div
            aria-label={handle}
            className={cn(
                "flex items-center justify-center bg-linear-to-br from-brand-primary/35 to-brand-secondary/35 text-text-app font-bold uppercase select-none",
                className,
                fallbackClassName,
            )}
            style={style}
        >
            {initials}
        </div>
    );
}
