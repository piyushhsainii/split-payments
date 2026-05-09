'use client';

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, Mail, CheckCircle2, Loader2, Key } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";

const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function LoginPage() {
    const [step, setStep] = useState<"email" | "otp" | "success">("email");
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const router = useRouter();
    const searchParams = useSearchParams();
    const nextPath = searchParams.get("next") ?? "/dashboard";

    // ── Step 1: Send OTP to email ─────────────────────────────────────────────
    async function handleEmailSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!email) return;
        setIsLoading(true);
        setError("");

        const { error } = await supabase.auth.signInWithOtp({
            email,
            options: {
                // This creates a new user if they don't exist yet (sign up + sign in)
                shouldCreateUser: true,

                // Force a 6-digit code — without this Supabase sends a magic link
                emailRedirectTo: undefined,
            },
        });

        setIsLoading(false);

        if (error) {
            setError(error.message);
            return;
        }

        setStep("otp");
    }

    // ── Step 2: Verify OTP ────────────────────────────────────────────────────
    async function handleOtpSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (otp.length < 8) return;
        setIsLoading(true);
        setError("");

        const { error } = await supabase.auth.verifyOtp({
            email,
            token: otp,
            type: "email",
        });

        setIsLoading(false);

        if (error) {
            setError(error.message);
            return;
        }

        setStep("success");
        setTimeout(() => router.push(nextPath), 1200);
    }

    // ── Resend OTP ────────────────────────────────────────────────────────────
    async function handleResend() {
        setError("");
        const { error } = await supabase.auth.signInWithOtp({ email });
        if (error) setError(error.message);
        else setError(""); // could show a success toast here
    }

    // ── Google OAuth ──────────────────────────────────────────────────────────
    async function handleGoogleLogin() {
        setIsLoading(true);
        setError("");

        const { error } = await supabase.auth.signInWithOAuth({
            provider: "google",
            options: {
                redirectTo: `${window.location.origin}/auth/callback`,
                queryParams: {
                    access_type: "offline",
                    prompt: "consent",
                },
            },
        });

        // If error, Google redirect won't happen
        if (error) {
            setError(error.message);
            setIsLoading(false);
        }
        // On success: browser redirects to Google — nothing else to do here
    }

    return (
        <div className="min-h-screen bg-sys-bg text-sys-text flex flex-col justify-center relative overflow-hidden">
            {/* Background ambient */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#D9FF3F]/5 rounded-full blur-[120px] pointer-events-none" />

            <div className="w-full max-w-md mx-auto p-8 relative z-10">
                {/* Logo */}
                <div className="flex justify-center mb-12">
                    <div className="w-12 h-12 rounded-xl bg-[#D9FF3F] flex items-center justify-center shadow-[0_0_30px_rgba(217,255,63,0.3)]">
                        <div className="w-4 h-4 bg-sys-bg rounded-sm" />
                    </div>
                </div>

                <div className="bg-sys-bg-alt/50 backdrop-blur-xl border border-sys-gray/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
                    <AnimatePresence mode="wait">

                        {/* ── Email step ──────────────────────────────────────────────── */}
                        {step === "email" && (
                            <motion.div
                                key="email"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.25 }}
                            >
                                <div className="text-center mb-8">
                                    <h1 className="text-2xl font-medium tracking-tight mb-2 text-sys-text">Welcome back</h1>
                                    <p className="text-sys-muted text-sm">Log in or create an account to continue</p>
                                </div>

                                {/* Google OAuth */}
                                <button
                                    onClick={handleGoogleLogin}
                                    disabled={isLoading}
                                    className="w-full flex items-center justify-center gap-3 py-3 rounded-xl border border-sys-gray/20 bg-sys-gray/5 hover:bg-sys-gray/10 text-sys-text text-sm font-medium transition-colors mb-4 disabled:opacity-50"
                                >
                                    {/* Google "G" icon inline SVG — no external font needed */}
                                    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M17.64 9.2045C17.64 8.5663 17.5827 7.9527 17.4764 7.3636H9V10.845H13.8436C13.635 11.97 13.0009 12.9232 12.0477 13.5613V15.8195H14.9564C16.6582 14.2527 17.64 11.9454 17.64 9.2045Z" fill="#4285F4" />
                                        <path d="M9 18C11.43 18 13.4673 17.1941 14.9564 15.8195L12.0477 13.5613C11.2418 14.1013 10.2109 14.4204 9 14.4204C6.65591 14.4204 4.67182 12.8372 3.96409 10.71H0.957275V13.0418C2.43818 15.9831 5.48182 18 9 18Z" fill="#34A853" />
                                        <path d="M3.96409 10.71C3.78409 10.17 3.68182 9.5931 3.68182 9C3.68182 8.4068 3.78409 7.8299 3.96409 7.29V4.9581H0.957275C0.347727 6.1731 0 7.5477 0 9C0 10.4522 0.347727 11.8268 0.957275 13.0418L3.96409 10.71Z" fill="#FBBC05" />
                                        <path d="M9 3.5795C10.3213 3.5795 11.5077 4.0336 12.4405 4.9254L15.0218 2.344C13.4632 0.891818 11.4259 0 9 0C5.48182 0 2.43818 2.01681 0.957275 4.9581L3.96409 7.29C4.67182 5.1627 6.65591 3.5795 9 3.5795Z" fill="#EA4335" />
                                    </svg>
                                    Continue with Google
                                </button>

                                <div className="flex items-center gap-3 mb-4">
                                    <div className="flex-1 h-px bg-sys-gray/10" />
                                    <span className="text-[11px] text-sys-muted uppercase tracking-widest">or</span>
                                    <div className="flex-1 h-px bg-sys-gray/10" />
                                </div>

                                <form onSubmit={handleEmailSubmit} className="space-y-4">
                                    <div className="relative">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-sys-muted" />
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={e => { setEmail(e.target.value); setError(""); }}
                                            placeholder="Enter your email"
                                            className="w-full bg-sys-bg border border-sys-gray/20 rounded-xl py-3 pl-12 pr-4 text-sys-text placeholder:text-sys-muted focus:outline-none focus:border-sys-gray/50 transition-colors"
                                            required
                                            autoFocus
                                        />
                                    </div>

                                    {error && (
                                        <p className="text-[12px] text-red-400 text-center">{error}</p>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={isLoading || !email}
                                        className="w-full bg-sys-text text-sys-bg py-3 rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-sys-gray transition-colors disabled:opacity-50 disabled:cursor-not-allowed group"
                                    >
                                        {isLoading
                                            ? <Loader2 className="w-5 h-5 animate-spin" />
                                            : <>Continue <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></>
                                        }
                                    </button>
                                </form>

                                <p className="mt-6 text-center text-xs text-sys-muted">
                                    By continuing, you agree to our Terms of Service and Privacy Policy.
                                </p>
                            </motion.div>
                        )}

                        {/* ── OTP step ────────────────────────────────────────────────── */}
                        {step === "otp" && (
                            <motion.div
                                key="otp"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.25 }}
                            >
                                <div className="text-center mb-8">
                                    <h1 className="text-2xl font-medium tracking-tight mb-2 text-sys-text">Check your email</h1>
                                    <p className="text-sys-muted text-sm">
                                        We sent a 6-digit code to{" "}
                                        <span className="text-sys-text font-medium">{email}</span>
                                    </p>
                                </div>

                                <form onSubmit={handleOtpSubmit} className="space-y-6">
                                    <div className="relative">
                                        <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-sys-muted" />
                                        <input
                                            type="text"
                                            inputMode="numeric"
                                            maxLength={8}
                                            value={otp}
                                            onChange={e => { setOtp(e.target.value.replace(/[^0-9]/g, "")); setError(""); }}
                                            placeholder="00000000"
                                            autoFocus
                                            className="w-full bg-sys-bg border border-sys-gray/20 rounded-xl py-3 pl-12 pr-4 text-sys-text text-center tracking-[0.5em] font-mono text-lg placeholder:text-sys-muted placeholder:tracking-normal focus:outline-none focus:border-[#D9FF3F]/50 focus:ring-1 focus:ring-[#D9FF3F]/50 transition-all"
                                            required
                                        />
                                    </div>

                                    {error && (
                                        <p className="text-[12px] text-red-400 text-center -mt-2">{error}</p>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={isLoading || otp.length < 8}
                                        className="w-full bg-[#D9FF3F] text-[#0B0F0C] py-3 rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-[#cbf13a] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {isLoading
                                            ? <Loader2 className="w-5 h-5 animate-spin" />
                                            : "Verify code"
                                        }
                                    </button>
                                </form>

                                <div className="mt-8 text-center flex flex-col gap-3">
                                    <button
                                        onClick={() => { setStep("email"); setOtp(""); setError(""); }}
                                        className="text-sm text-sys-muted hover:text-sys-text transition-colors"
                                    >
                                        Use a different email
                                    </button>
                                    <button
                                        onClick={handleResend}
                                        className="text-sm text-sys-muted hover:text-sys-text transition-colors"
                                    >
                                        Resend code
                                    </button>
                                </div>
                            </motion.div>
                        )}

                        {/* ── Success step ─────────────────────────────────────────────── */}
                        {step === "success" && (
                            <motion.div
                                key="success"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="text-center py-8"
                            >
                                <div className="w-16 h-16 bg-[#77D8B0]/10 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <CheckCircle2 className="w-8 h-8 text-[#77D8B0]" />
                                </div>
                                <h2 className="text-xl font-medium text-sys-text mb-2">Verified successfully</h2>
                                <p className="text-sys-muted text-sm flex items-center justify-center gap-2">
                                    <Loader2 className="w-3 h-3 animate-spin" /> Redirecting to dashboard...
                                </p>
                            </motion.div>
                        )}

                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}