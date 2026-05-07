'use client';

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";

export function ThemeRouteHandler() {
    const pathname = usePathname();
    const { setTheme } = useTheme();

    useEffect(() => {
        const isDashboard = pathname.startsWith("/dashboard");

        setTheme(isDashboard ? "dark" : "light");
    }, [pathname, setTheme]);

    return null;
}