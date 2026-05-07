'use client';

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, Mail, CheckCircle2, Loader2, Key } from "lucide-react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
    const [step, setStep] = useState(0);
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    const handleEmailSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!email) return;
        setIsLoading(true);
        setTimeout(() => {
            setIsLoading(false);
            setStep(1);
        }, 1500);
    };

    const handleOtpSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (otp.length < 6) return;
        setIsLoading(true);
        setTimeout(() => {
            setIsLoading(false);
            setStep(2);
            setTimeout(() => {
                router.push("/dashboard");
            }, 1500);
        }, 1500);
    };

    return (
        <div className="min-h-screen bg-sys-bg text-sys-text flex flex-col justify-center relative overflow-hidden">
            {/* Background ambient light */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#D9FF3F]/5 rounded-full blur-[120px] pointer-events-none" />

            <div className="w-full max-w-md mx-auto p-8 relative z-10">
                <div className="flex justify-center mb-12">
                    <div className="w-12 h-12 rounded-xl bg-[#D9FF3F] flex items-center justify-center shadow-[0_0_30px_rgba(217,255,63,0.3)]">
                        <div className="w-4 h-4 bg-sys-bg rounded-sm" />
                    </div>
                </div>

                <div className="bg-sys-bg-alt/50 backdrop-blur-xl border border-sys-gray/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
                    <AnimatePresence mode="wait">
                        {step === 0 && (
                            <motion.div
                                key="step0"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.3 }}
                            >
                                <div className="text-center mb-8">
                                    <h1 className="text-2xl font-medium tracking-tight mb-2 text-sys-text">Welcome back</h1>
                                    <p className="text-sys-muted text-sm">Log in or create an account to continue</p>
                                </div>

                                <form onSubmit={handleEmailSubmit} className="space-y-4">
                                    <div className="relative">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-sys-muted" />
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="Enter your email"
                                            className="w-full bg-sys-bg border border-sys-gray/20 rounded-xl py-3 pl-12 pr-4 text-sys-text placeholder:text-sys-muted focus:outline-none focus:border-sys-gray/50 transition-colors"
                                            required
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={isLoading || !email}
                                        className="w-full bg-sys-text text-sys-bg py-3 rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-sys-gray transition-colors disabled:opacity-50 disabled:cursor-not-allowed group"
                                    >
                                        {isLoading ? (
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                        ) : (
                                            <>
                                                Continue <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                            </>
                                        )}
                                    </button>
                                </form>

                                <div className="mt-8 text-center">
                                    <p className="text-xs text-sys-muted">
                                        By continuing, you agree to our Terms of Service and Privacy Policy.
                                    </p>
                                </div>
                            </motion.div>
                        )}

                        {step === 1 && (
                            <motion.div
                                key="step1"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.3 }}
                            >
                                <div className="text-center mb-8">
                                    <h1 className="text-2xl font-medium tracking-tight mb-2 text-sys-text">Check your email</h1>
                                    <p className="text-sys-muted text-sm">We sent a 6-digit code to <span className="text-sys-text font-medium">{email}</span></p>
                                </div>

                                <form onSubmit={handleOtpSubmit} className="space-y-6">
                                    <div className="relative">
                                        <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-sys-muted" />
                                        <input
                                            type="text"
                                            maxLength={6}
                                            value={otp}
                                            onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                                            placeholder="Enter 6-digit code"
                                            className="w-full bg-sys-bg border border-sys-gray/20 rounded-xl py-3 pl-12 pr-4 text-sys-text text-center tracking-[0.5em] font-mono text-lg placeholder:text-sys-muted placeholder:tracking-normal focus:outline-none focus:border-[#D9FF3F]/50 focus:ring-1 focus:ring-[#D9FF3F]/50 transition-all"
                                            required
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={isLoading || otp.length < 6}
                                        className="w-full bg-[#D9FF3F] text-[#0B0F0C] py-3 rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-[#cbf13a] transition-colors disabled:opacity-50 disabled:cursor-not-allowed group"
                                    >
                                        {isLoading ? (
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                        ) : (
                                            <>
                                                Verify code
                                            </>
                                        )}
                                    </button>
                                </form>

                                <div className="mt-8 text-center flex flex-col gap-3">
                                    <button onClick={() => setStep(0)} className="text-sm text-sys-muted hover:text-sys-text transition-colors">
                                        Use a different email
                                    </button>
                                    <button className="text-sm text-sys-muted hover:text-sys-text transition-colors">
                                        Resend code
                                    </button>
                                </div>
                            </motion.div>
                        )}

                        {step === 2 && (
                            <motion.div
                                key="step2"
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
