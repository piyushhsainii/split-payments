import type { Metadata } from 'next';
import './globals.css';

import { Inter } from "next/font/google";
import { cn } from "@/lib/utils";

import { ThemeProvider } from "@/components/theme-provider";
import { ThemeRouteHandler } from '@/components/theme-route-handler';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: 'Split | Global Expense Settlement',
  description:
    'The modern Splitwise for remote teams, travelers, and global friends. Powered by Dodo Payments and Solana.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "font-sans antialiased",
        inter.variable
      )}
    >
      <body className="min-h-screen bg-sys-bg text-sys-text selection:bg-brand-neon selection:text-brand-black">
        <ThemeProvider>
          <ThemeRouteHandler />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}