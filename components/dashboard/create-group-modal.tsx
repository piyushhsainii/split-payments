'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
    X, Plus, ArrowRight, ArrowLeft, Link, Check, Copy,
    Plane, Home, UtensilsCrossed, PartyPopper, Briefcase, MoreHorizontal,
} from 'lucide-react';
import { createClient } from '@supabase/supabase-js';

// ─── Types ────────────────────────────────────────────────────────────────────
interface CreateGroupModalProps {
    isOpen: boolean;
    onClose: () => void;
    onCreated?: (group: CreatedGroup) => void;
    token: string; // Supabase access_token from useSession()
}

interface CreatedGroup {
    id: string;
    name: string;
    invite_code: string;
    emoji: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────
const EMOJIS = ['🌏', '✈️', '🏠', '🎿', '🍕', '🎉', '💼', '🏖️', '🎶', '🚗', '🏕️', '💪'];

const CURRENCIES = ['USD', 'EUR', 'INR', 'GBP', 'USDC', 'JPY', 'SGD', 'AED'];

const CATEGORIES = [
    { label: 'Travel', icon: Plane },
    { label: 'Housing', icon: Home },
    { label: 'Food', icon: UtensilsCrossed },
    { label: 'Events', icon: PartyPopper },
    { label: 'Work', icon: Briefcase },
    { label: 'Other', icon: MoreHorizontal },
];

type Step = 'details' | 'members' | 'review' | 'success';

// ─── CreateGroupModal ─────────────────────────────────────────────────────────
export function CreateGroupModal({ isOpen, onClose, onCreated, token }: CreateGroupModalProps) {
    const [step, setStep] = useState<Step>('details');
    const [loading, setLoading] = useState(false);
    const [createdGroup, setCreatedGroup] = useState<CreatedGroup | null>(null);
    const [copied, setCopied] = useState(false);

    // Step 1 fields
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [emoji, setEmoji] = useState('🌏');
    const [currency, setCurrency] = useState('USD');
    const [category, setCategory] = useState('Travel');
    const [nameError, setNameError] = useState('');

    // Step 2 fields
    const [emailInput, setEmailInput] = useState('');
    const [members, setMembers] = useState<string[]>([]);
    const [emailError, setEmailError] = useState('');
    const emailRef = useRef<HTMLInputElement>(null);

    const stepIndex = { details: 0, members: 1, review: 2, success: 3 };
    const currentStepIndex = stepIndex[step];

    // Reset when modal closes
    useEffect(() => {
        if (!isOpen) {
            setTimeout(() => {
                setStep('details');
                setName(''); setDescription(''); setEmoji('🌏');
                setCurrency('USD'); setCategory('Travel');
                setMembers([]); setEmailInput('');
                setNameError(''); setEmailError('');
                setCreatedGroup(null); setCopied(false);
                setLoading(false);
            }, 300);
        }
    }, [isOpen]);

    // Focus email input when reaching step 2
    useEffect(() => {
        if (step === 'members') {
            setTimeout(() => emailRef.current?.focus(), 100);
        }
    }, [step]);

    // ── Validation ──────────────────────────────────────────────────────────────
    function validateEmail(email: string) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function addMember() {
        const email = emailInput.trim().toLowerCase();
        if (!validateEmail(email)) { setEmailError('Enter a valid email'); return; }
        if (members.includes(email)) { setEmailError('Already added'); return; }
        setMembers(prev => [...prev, email]);
        setEmailInput('');
        setEmailError('');
    }

    function removeMember(email: string) {
        setMembers(prev => prev.filter(m => m !== email));
    }

    // ── Navigation ───────────────────────────────────────────────────────────────
    function handleNext() {
        if (step === 'details') {
            if (!name.trim()) { setNameError('Group name is required'); return; }
            setNameError('');
            setStep('members');
        } else if (step === 'members') {
            setStep('review');
        } else if (step === 'review') {
            handleCreate();
        }
    }

    function handleBack() {
        if (step === 'members') setStep('details');
        else if (step === 'review') setStep('members');
    }

    // ── Create API call ──────────────────────────────────────────────────────────
    async function handleCreate() {
        setLoading(true);
        try {
            const res = await fetch('/api/groups', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    name: name.trim(),
                    description: description.trim() || undefined,
                    currency,
                    // Store emoji + category in description metadata or extend your schema:
                    // For now we prepend emoji to name on the server side
                    // You can also add `emoji` and `category` columns to your groups table
                }),
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error ?? 'Failed to create group');
            }

            const { group } = await res.json();

            // Invite members via email (fire-and-forget in this demo)
            if (members.length > 0) {
                fetch('/api/groups/invite', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({ group_id: group.id, emails: members }),
                }).catch(console.error);
            }

            const created: CreatedGroup = {
                id: group.id,
                name: group.name,
                invite_code: group.invite_code,
                emoji,
            };

            setCreatedGroup(created);
            setStep('success');
            onCreated?.(created);
        } catch (err) {
            alert((err as Error).message);
        } finally {
            setLoading(false);
        }
    }

    // ── Copy invite link ─────────────────────────────────────────────────────────
    function copyInviteLink() {
        if (!createdGroup) return;
        const url = `${window.location.origin}/join/${createdGroup.invite_code}`;
        navigator.clipboard.writeText(url).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    }

    // ─── Render ──────────────────────────────────────────────────────────────────
    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
                        onClick={onClose}
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.96, y: 8 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96, y: 8 }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
                    >
                        <div
                            className="pointer-events-auto w-full max-w-[480px] rounded-[24px] bg-sys-bg border border-sys-gray/10 shadow-2xl overflow-hidden"
                            onClick={e => e.stopPropagation()}
                        >
                            {/* Header */}
                            <div className="flex items-center justify-between px-6 pt-6">
                                <div className="flex items-center gap-2.5">
                                    <span className="text-2xl">{emoji}</span>
                                    <span className="text-[18px] font-medium text-sys-text tracking-tight">
                                        {step === 'details' && 'Create a group'}
                                        {step === 'members' && 'Invite members'}
                                        {step === 'review' && 'Confirm details'}
                                        {step === 'success' && 'Group created!'}
                                    </span>
                                </div>
                                <button
                                    onClick={onClose}
                                    className="w-8 h-8 rounded-full border border-sys-gray/10 bg-sys-gray/5 hover:bg-sys-gray/10 flex items-center justify-center text-sys-muted hover:text-sys-text transition-colors"
                                    aria-label="Close"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Step progress bar */}
                            {step !== 'success' && (
                                <div className="flex gap-1.5 px-6 pt-5">
                                    {(['details', 'members', 'review'] as Step[]).map((s, i) => (
                                        <div
                                            key={s}
                                            className="h-[3px] flex-1 rounded-full transition-all duration-300"
                                            style={{
                                                background: i < currentStepIndex
                                                    ? '#D9FF3F'
                                                    : i === currentStepIndex
                                                        ? 'rgba(217,255,63,0.45)'
                                                        : 'rgba(255,255,255,0.1)',
                                            }}
                                        />
                                    ))}
                                </div>
                            )}

                            {/* ── Step 1: Details ─────────────────────────────────────────── */}
                            <AnimatePresence mode="wait">
                                {step === 'details' && (
                                    <motion.div
                                        key="details"
                                        initial={{ opacity: 0, x: 12 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -12 }}
                                        transition={{ duration: 0.18 }}
                                        className="px-6 pt-5 pb-2 space-y-4"
                                    >
                                        {/* Name */}
                                        <div>
                                            <label className="block text-[11px] font-medium uppercase tracking-widest text-sys-muted mb-2">
                                                Group name
                                            </label>
                                            <input
                                                type="text"
                                                value={name}
                                                onChange={e => { setName(e.target.value); if (e.target.value.trim()) setNameError(''); }}
                                                placeholder="e.g. Tokyo Trip, SF Apartment…"
                                                maxLength={40}
                                                autoFocus
                                                className="w-full bg-sys-gray/5 border border-sys-gray/10 focus:border-[#D9FF3F]/40 focus:bg-[#D9FF3F]/[0.02] rounded-xl px-3.5 py-3 text-sm text-sys-text outline-none transition-colors placeholder:text-sys-muted/40"
                                            />
                                            <div className="flex justify-between items-center mt-1">
                                                {nameError
                                                    ? <span className="text-[12px] text-red-400">{nameError}</span>
                                                    : <span />}
                                                <span className="text-[11px] text-sys-muted/40">{name.length}/40</span>
                                            </div>
                                        </div>

                                        {/* Description */}
                                        <div>
                                            <label className="block text-[11px] font-medium uppercase tracking-widest text-sys-muted mb-2">
                                                Description <span className="opacity-40">(optional)</span>
                                            </label>
                                            <textarea
                                                value={description}
                                                onChange={e => setDescription(e.target.value)}
                                                placeholder="What's this group for?"
                                                maxLength={120}
                                                rows={2}
                                                className="w-full bg-sys-gray/5 border border-sys-gray/10 focus:border-[#D9FF3F]/40 rounded-xl px-3.5 py-3 text-sm text-sys-text outline-none transition-colors placeholder:text-sys-muted/40 resize-none"
                                            />
                                            <div className="text-right text-[11px] text-sys-muted/40">{description.length}/120</div>
                                        </div>

                                        {/* Emoji */}
                                        <div>
                                            <label className="block text-[11px] font-medium uppercase tracking-widest text-sys-muted mb-2">
                                                Pick an emoji
                                            </label>
                                            <div className="grid grid-cols-6 gap-1.5">
                                                {EMOJIS.map(e => (
                                                    <button
                                                        key={e}
                                                        onClick={() => setEmoji(e)}
                                                        className={`py-2 rounded-xl border text-xl transition-all ${emoji === e
                                                                ? 'bg-[#D9FF3F]/10 border-[#D9FF3F]/40 scale-105'
                                                                : 'bg-sys-gray/5 border-sys-gray/10 hover:border-sys-gray/20 hover:scale-105'
                                                            }`}
                                                    >
                                                        {e}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Currency */}
                                        <div>
                                            <label className="block text-[11px] font-medium uppercase tracking-widest text-sys-muted mb-2">
                                                Settlement currency
                                            </label>
                                            <div className="grid grid-cols-4 gap-2">
                                                {CURRENCIES.map(c => (
                                                    <button
                                                        key={c}
                                                        onClick={() => setCurrency(c)}
                                                        className={`py-2.5 rounded-xl border text-[13px] font-medium transition-all ${currency === c
                                                                ? 'bg-[#D9FF3F]/10 border-[#D9FF3F]/40 text-[#D9FF3F]'
                                                                : 'bg-sys-gray/5 border-sys-gray/10 text-sys-muted hover:border-sys-gray/20 hover:text-sys-text'
                                                            }`}
                                                    >
                                                        {c}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Category */}
                                        <div>
                                            <label className="block text-[11px] font-medium uppercase tracking-widest text-sys-muted mb-2">
                                                Category
                                            </label>
                                            <div className="grid grid-cols-3 gap-2">
                                                {CATEGORIES.map(({ label, icon: Icon }) => (
                                                    <button
                                                        key={label}
                                                        onClick={() => setCategory(label)}
                                                        className={`py-2.5 px-3 rounded-xl border text-[13px] flex items-center gap-1.5 justify-center transition-all ${category === label
                                                                ? 'bg-[#D9FF3F]/10 border-[#D9FF3F]/40 text-[#D9FF3F]'
                                                                : 'bg-sys-gray/5 border-sys-gray/10 text-sys-muted hover:border-sys-gray/20 hover:text-sys-text'
                                                            }`}
                                                    >
                                                        <Icon className="w-3.5 h-3.5" />
                                                        {label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </motion.div>
                                )}

                                {/* ── Step 2: Members ────────────────────────────────────────── */}
                                {step === 'members' && (
                                    <motion.div
                                        key="members"
                                        initial={{ opacity: 0, x: 12 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -12 }}
                                        transition={{ duration: 0.18 }}
                                        className="px-6 pt-5 pb-2"
                                    >
                                        <label className="block text-[11px] font-medium uppercase tracking-widest text-sys-muted mb-2">
                                            Invite members by email
                                        </label>
                                        <div className="flex gap-2">
                                            <input
                                                ref={emailRef}
                                                type="email"
                                                value={emailInput}
                                                onChange={e => { setEmailInput(e.target.value); setEmailError(''); }}
                                                onKeyDown={e => e.key === 'Enter' && addMember()}
                                                placeholder="teammate@email.com"
                                                className="flex-1 bg-sys-gray/5 border border-sys-gray/10 focus:border-[#D9FF3F]/40 rounded-xl px-3.5 py-3 text-sm text-sys-text outline-none transition-colors placeholder:text-sys-muted/40"
                                            />
                                            <button
                                                onClick={addMember}
                                                className="px-4 py-3 bg-sys-gray/5 border border-sys-gray/10 hover:bg-sys-gray/10 rounded-xl text-sys-text text-sm transition-colors flex items-center gap-1.5"
                                            >
                                                <Plus className="w-4 h-4" /> Add
                                            </button>
                                        </div>
                                        {emailError && <p className="text-[12px] text-red-400 mt-1">{emailError}</p>}

                                        {/* Member chips */}
                                        {members.length > 0 && (
                                            <div className="mt-3 space-y-2 max-h-[160px] overflow-y-auto pr-1">
                                                <AnimatePresence>
                                                    {members.map(email => (
                                                        <motion.div
                                                            key={email}
                                                            initial={{ opacity: 0, height: 0 }}
                                                            animate={{ opacity: 1, height: 'auto' }}
                                                            exit={{ opacity: 0, height: 0 }}
                                                            transition={{ duration: 0.15 }}
                                                            className="flex items-center gap-2.5 px-3 py-2 bg-sys-gray/5 border border-sys-gray/10 rounded-xl"
                                                        >
                                                            <div className="w-7 h-7 rounded-full bg-[#D9FF3F]/10 border border-[#D9FF3F]/20 flex items-center justify-center text-[11px] text-[#D9FF3F] font-medium flex-shrink-0">
                                                                {email.slice(0, 2).toUpperCase()}
                                                            </div>
                                                            <span className="text-[13px] text-sys-text flex-1 truncate">{email}</span>
                                                            <button
                                                                onClick={() => removeMember(email)}
                                                                className="text-sys-muted/40 hover:text-sys-muted transition-colors"
                                                                aria-label={`Remove ${email}`}
                                                            >
                                                                <X className="w-3.5 h-3.5" />
                                                            </button>
                                                        </motion.div>
                                                    ))}
                                                </AnimatePresence>
                                            </div>
                                        )}

                                        <div className="mt-4 mb-2 rounded-xl bg-sys-gray/5 border border-sys-gray/10 px-4 py-3">
                                            <p className="text-[12px] text-sys-muted leading-relaxed">
                                                Members get an email invite. You can also share the invite link after creation.
                                            </p>
                                        </div>
                                    </motion.div>
                                )}

                                {/* ── Step 3: Review ─────────────────────────────────────────── */}
                                {step === 'review' && (
                                    <motion.div
                                        key="review"
                                        initial={{ opacity: 0, x: 12 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -12 }}
                                        transition={{ duration: 0.18 }}
                                        className="px-6 pt-5 pb-2"
                                    >
                                        <div className="rounded-[18px] bg-sys-gray/5 border border-sys-gray/10 p-4">
                                            <div className="flex items-center gap-3 mb-4">
                                                <span className="text-3xl">{emoji}</span>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-[16px] font-medium text-sys-text tracking-tight truncate">{name}</p>
                                                    <p className="text-[12px] text-sys-muted mt-0.5 truncate">{description || 'No description'}</p>
                                                </div>
                                                <span className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-[#D9FF3F]/10 text-[#D9FF3F] border border-[#D9FF3F]/20 flex-shrink-0">
                                                    {category}
                                                </span>
                                            </div>

                                            <div className="grid grid-cols-2 gap-2">
                                                <div className="bg-sys-gray/5 rounded-xl px-3 py-2.5">
                                                    <p className="text-[11px] text-sys-muted mb-1">Currency</p>
                                                    <p className="text-[14px] font-medium text-sys-text">{currency}</p>
                                                </div>
                                                <div className="bg-sys-gray/5 rounded-xl px-3 py-2.5">
                                                    <p className="text-[11px] text-sys-muted mb-1">Members invited</p>
                                                    <p className="text-[14px] font-medium text-sys-text">{members.length || '—'}</p>
                                                </div>
                                            </div>

                                            {members.length > 0 && (
                                                <div className="mt-3 flex flex-wrap gap-1.5">
                                                    {members.slice(0, 5).map(email => (
                                                        <span key={email} className="text-[11px] px-2 py-1 rounded-lg bg-sys-gray/10 border border-sys-gray/10 text-sys-muted truncate max-w-[140px]">
                                                            {email}
                                                        </span>
                                                    ))}
                                                    {members.length > 5 && (
                                                        <span className="text-[11px] px-2 py-1 rounded-lg bg-sys-gray/10 text-sys-muted">
                                                            +{members.length - 5} more
                                                        </span>
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        <div className="mt-3 mb-2 rounded-xl bg-[#D9FF3F]/[0.04] border border-[#D9FF3F]/15 px-4 py-3">
                                            <p className="text-[12px] text-[#D9FF3F]/70 leading-relaxed">
                                                Expenses will be settled in USDC via Dodo Payments — cross-border, no fees.
                                            </p>
                                        </div>
                                    </motion.div>
                                )}

                                {/* ── Success state ──────────────────────────────────────────── */}
                                {step === 'success' && createdGroup && (
                                    <motion.div
                                        key="success"
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ duration: 0.2 }}
                                        className="px-6 pt-8 pb-6 text-center"
                                    >
                                        <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-[#D9FF3F]/10 border border-[#D9FF3F]/30 flex items-center justify-center">
                                            <Check className="w-7 h-7 text-[#D9FF3F]" strokeWidth={2.5} />
                                        </div>
                                        <h3 className="text-[20px] font-medium text-sys-text tracking-tight mb-2">
                                            {createdGroup.emoji} {createdGroup.name} created!
                                        </h3>
                                        <p className="text-[13px] text-sys-muted leading-relaxed mb-6">
                                            Share the invite link with your team. Members can also join via email invite.
                                        </p>

                                        {/* Invite link box */}
                                        <button
                                            onClick={copyInviteLink}
                                            className="w-full flex items-center gap-3 px-4 py-3 bg-sys-gray/5 border border-sys-gray/10 hover:border-sys-gray/20 rounded-xl text-left transition-colors group mb-6"
                                        >
                                            <Link className="w-4 h-4 text-sys-muted flex-shrink-0" />
                                            <span className="text-[13px] font-mono text-[#D9FF3F] tracking-wider flex-1 truncate">
                                                split.app/join/{createdGroup.invite_code}
                                            </span>
                                            <span className={`text-[11px] flex items-center gap-1 flex-shrink-0 transition-colors ${copied ? 'text-[#D9FF3F]' : 'text-sys-muted'}`}>
                                                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                                                {copied ? 'copied' : 'copy'}
                                            </span>
                                        </button>

                                        <button
                                            onClick={onClose}
                                            className="w-full py-3.5 bg-[#D9FF3F] hover:bg-[#cbf13a] text-black text-[14px] font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
                                        >
                                            <Check className="w-4 h-4" /> Done
                                        </button>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Footer with navigation buttons */}
                            {step !== 'success' && (
                                <div className="px-6 pb-6 pt-2 flex gap-2.5">
                                    {(step === 'members' || step === 'review') && (
                                        <button
                                            onClick={handleBack}
                                            className="px-4 py-3.5 bg-sys-gray/5 border border-sys-gray/10 hover:bg-sys-gray/10 text-sys-text text-[14px] rounded-xl transition-colors flex items-center gap-1.5"
                                        >
                                            <ArrowLeft className="w-4 h-4" />
                                            Back
                                        </button>
                                    )}
                                    <button
                                        onClick={handleNext}
                                        disabled={step === 'details' && !name.trim() || loading}
                                        className="flex-1 py-3.5 bg-[#D9FF3F] hover:bg-[#cbf13a] disabled:opacity-40 disabled:cursor-not-allowed text-black text-[14px] font-medium rounded-xl transition-all flex items-center justify-center gap-2"
                                    >
                                        {loading ? (
                                            <>
                                                <span className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                                                Creating…
                                            </>
                                        ) : step === 'review' ? (
                                            <>Create group <Check className="w-4 h-4" /></>
                                        ) : (
                                            <>Continue <ArrowRight className="w-4 h-4" /></>
                                        )}
                                    </button>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}