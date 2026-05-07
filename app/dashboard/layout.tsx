import { ReactNode } from "react";
import { Sidebar } from "@/components/dashboard/sidebar";
import { TopNavbar } from "@/components/dashboard/top-navbar";

export default function DashboardLayout({ children }: { children: ReactNode }) {
    return (
        <div className="flex h-screen bg-sys-bg text-sys-text overflow-hidden">
            <Sidebar />
            <div className="flex-1 flex flex-col min-w-0 relative">
                <TopNavbar />
                <main className="flex-1 overflow-y-auto no-scrollbar relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-[#00E5FF]/5 via-transparent to-transparent pointer-events-none" />
                    {children}
                </main>
            </div>
        </div>
    );
}
