'use client';

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export function ThemeToggle() {
    const { setTheme, resolvedTheme } = useTheme();

    const [mounted, setMounted] = React.useState(false);

    React.useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return null;

    const isDark = resolvedTheme === "dark";

    return (
        <button
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className="relative w-8 h-8 rounded-full border border-sys-gray/10 flex items-center justify-center text-sys-muted hover:text-sys-text hover:bg-sys-gray/10 transition-colors"
        >
            <Sun className="h-4 w-4 transition-all scale-0 rotate-90 dark:scale-100 dark:rotate-0" />

            <Moon className="absolute h-4 w-4 transition-all scale-100 rotate-0 dark:scale-0 dark:-rotate-90" />

            <span className="sr-only">Toggle theme</span>
        </button>
    );
}