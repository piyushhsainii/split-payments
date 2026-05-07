'use client';

import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Plus, Users, ArrowRightLeft, MoreHorizontal, Link } from 'lucide-react';
import { createClient } from '@supabase/supabase-js';
import { CreateGroupModal } from '@/components/dashboard/create-group-modal';

// ─── Types ────────────────────────────────────────────────────────────────────
interface GroupWithBalance {
  id: string;
  name: string;
  invite_code: string;
  currency: string;
  member_count: number;
  total_spend: number;
  your_balance: number;
  type: 'owed' | 'owe' | 'settled';
}

// ─── Supabase client (browser) ────────────────────────────────────────────────
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// ─── Groups view ─────────────────────────────────────────────────────────────
export function Groups() {
  const [groups, setGroups] = useState<GroupWithBalance[]>([]);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [joinModalOpen, setJoinModalOpen] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState('');

  useEffect(() => {
    async function bootstrap() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      setToken(session.access_token);
      await fetchGroups(session.access_token);
    }
    bootstrap();
  }, []);

  async function fetchGroups(accessToken: string) {
    setLoading(true);
    try {
      const res = await fetch('/api/groups', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!res.ok) throw new Error('Failed to fetch groups');
      const { groups: rawGroups } = await res.json();

      // For each group, get balance info
      const enriched = await Promise.all(
        rawGroups.map(async (g: { id: string; name: string; invite_code: string; currency: string }) => {
          const balRes = await fetch(`/api/groups/balances?group_id=${g.id}`, {
            headers: { Authorization: `Bearer ${accessToken}` },
          });

          let yourBalance = 0;
          let totalSpend = 0;

          if (balRes.ok) {
            const { balances } = await balRes.json();
            const { data: { user } } = await supabase.auth.getUser();
            const mine = balances.find((b: { user_id: string; net_usdc: number }) => b.user_id === user?.id);
            yourBalance = mine?.net_usdc ?? 0;
          }

          // Count members from group_members join we already have
          const memberCount = rawGroups.find((rg: { id: string }) => rg.id === g.id)
            ?.group_members?.length ?? 0;

          return {
            id: g.id,
            name: g.name,
            invite_code: g.invite_code,
            currency: g.currency,
            member_count: memberCount,
            total_spend: totalSpend,
            your_balance: yourBalance,
            type: yourBalance > 0 ? 'owed' : yourBalance < 0 ? 'owe' : 'settled',
          } as GroupWithBalance;
        })
      );

      setGroups(enriched);
    } catch (err) {
      console.error('fetchGroups error:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleJoin() {
    if (!inviteCode.trim()) { setJoinError('Enter an invite code'); return; }
    setJoining(true);
    setJoinError('');
    try {
      const res = await fetch('/api/groups/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ invite_code: inviteCode.trim() }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? 'Failed to join group');
      }
      setJoinModalOpen(false);
      setInviteCode('');
      fetchGroups(token);
    } catch (err) {
      setJoinError((err as Error).message);
    } finally {
      setJoining(false);
    }
  }

  // ── Derived totals ────────────────────────────────────────────────────────
  const totalOwed = groups
    .filter(g => g.type === 'owed')
    .reduce((sum, g) => sum + g.your_balance, 0);
  const totalOwe = groups
    .filter(g => g.type === 'owe')
    .reduce((sum, g) => sum + Math.abs(g.your_balance), 0);

  return (
    <div className="space-y-6 pb-20">
      {/* Header actions */}
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <button
            onClick={() => setModalOpen(true)}
            className="px-4 py-2 bg-[#D9FF3F] text-black text-sm font-medium rounded-lg flex items-center gap-2 hover:bg-[#cbf13a] transition-colors"
          >
            <Plus className="w-4 h-4" /> New Group
          </button>
          <button
            onClick={() => setJoinModalOpen(true)}
            className="px-4 py-2 bg-sys-gray/5 hover:bg-sys-gray/10 text-sys-text text-sm font-medium rounded-lg flex items-center gap-2 transition-colors border border-sys-gray/10"
          >
            <Link className="w-4 h-4" /> Join via Link
          </button>
        </div>
        <div className="flex items-center gap-4 text-sm text-sys-muted">
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#77D8B0]" />
            Total Owed: <span className="text-sys-text font-medium">${totalOwed.toFixed(2)}</span>
          </span>
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#f87171]" />
            You Owe: <span className="text-sys-text font-medium">${totalOwe.toFixed(2)}</span>
          </span>
        </div>
      </div>

      {/* Groups grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mt-8">
          {[1, 2, 3].map(i => (
            <div key={i} className="rounded-[24px] bg-sys-bg border border-sys-gray/10 p-6 h-52 animate-pulse" />
          ))}
        </div>
      ) : groups.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 text-center py-20 rounded-[24px] bg-sys-bg border border-sys-gray/10 border-dashed"
        >
          <p className="text-sys-muted text-lg mb-2">No groups yet</p>
          <p className="text-sys-muted/50 text-sm">Create a group to start splitting expenses</p>
          <button
            onClick={() => setModalOpen(true)}
            className="mt-4 px-5 py-2.5 bg-[#D9FF3F] text-black text-sm font-medium rounded-lg flex items-center gap-2 mx-auto hover:bg-[#cbf13a] transition-colors"
          >
            <Plus className="w-4 h-4" /> Create first group
          </button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mt-8">
          {groups.map((group, i) => (
            <GroupCard key={group.id} group={group} index={i} />
          ))}
        </div>
      )}

      {/* Create Group Modal */}
      <CreateGroupModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        token={token}
        onCreated={() => {
          setModalOpen(false);
          fetchGroups(token);
        }}
      />

      {/* Join Group Modal */}
      {joinModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setJoinModalOpen(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative w-full max-w-sm bg-sys-bg border border-sys-gray/10 rounded-[24px] p-6"
          >
            <h3 className="text-[18px] font-medium text-sys-text mb-1 tracking-tight">Join a group</h3>
            <p className="text-[13px] text-sys-muted mb-4">Enter the invite code from your group admin.</p>
            <input
              type="text"
              value={inviteCode}
              onChange={e => { setInviteCode(e.target.value); setJoinError(''); }}
              onKeyDown={e => e.key === 'Enter' && handleJoin()}
              placeholder="e.g. a1b2c3 or full link"
              autoFocus
              className="w-full bg-sys-gray/5 border border-sys-gray/10 focus:border-[#D9FF3F]/40 rounded-xl px-3.5 py-3 text-sm text-sys-text outline-none transition-colors placeholder:text-sys-muted/40 font-mono mb-2"
            />
            {joinError && <p className="text-[12px] text-red-400 mb-3">{joinError}</p>}
            <div className="flex gap-2.5 mt-4">
              <button
                onClick={() => setJoinModalOpen(false)}
                className="flex-1 py-3 bg-sys-gray/5 border border-sys-gray/10 text-sys-text text-sm rounded-xl hover:bg-sys-gray/10 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleJoin}
                disabled={joining}
                className="flex-1 py-3 bg-[#D9FF3F] hover:bg-[#cbf13a] text-black text-sm font-medium rounded-xl transition-colors disabled:opacity-50"
              >
                {joining ? 'Joining…' : 'Join Group'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

// ─── GroupCard (same structure as original, now using real data) ─────────────
function GroupCard({ group, index }: { group: GroupWithBalance; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      className="group relative rounded-[24px] bg-sys-bg border border-sys-gray/10 p-6 shadow-xl hover:border-sys-gray/20 transition-all cursor-pointer overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-sys-gray/5 rounded-full blur-[80px] group-hover:bg-[#D9FF3F]/10 transition-colors pointer-events-none" />

      <div className="flex items-start justify-between mb-8 relative z-10">
        <div>
          <h3 className="text-xl font-medium text-sys-text tracking-tight">{group.name}</h3>
          <div className="flex items-center gap-2 text-sys-muted text-sm mt-2">
            <Users className="w-4 h-4" />
            <span>{group.member_count} members</span>
          </div>
        </div>
        <button className="text-sys-muted hover:text-sys-text transition-colors p-2 rounded-full hover:bg-sys-gray/10">
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* Avatars */}
      <div className="mb-8 flex -space-x-2 relative z-10">
        {[1, 2, 3, 4].map(n => (
          <div
            key={n}
            className="w-8 h-8 rounded-full border-2 border-sys-bg bg-sys-gray/10 flex items-center justify-center overflow-hidden"
          >
            <img
              src={`https://api.dicebear.com/7.x/notionists/svg?seed=${group.name}${n}&backgroundColor=transparent`}
              className="w-full h-full scale-150"
              alt=""
            />
          </div>
        ))}
        {group.member_count > 4 && (
          <div className="w-8 h-8 rounded-full border-2 border-sys-bg bg-sys-gray/5 flex items-center justify-center text-xs text-sys-muted font-medium">
            +{group.member_count - 4}
          </div>
        )}
      </div>

      <div className="pt-6 border-t border-sys-gray/5 flex items-end justify-between relative z-10">
        <div>
          <span className="text-sys-muted text-xs font-mono mb-1 block">Currency</span>
          <span className="text-sys-text font-medium">{group.currency}</span>
        </div>
        <div className="text-right">
          <span className="text-sys-muted text-xs font-mono mb-1 block">Your Balance</span>
          <span
            className={`font-medium ${group.type === 'owed'
                ? 'text-[#77D8B0]'
                : group.type === 'owe'
                  ? 'text-[#f87171]'
                  : 'text-sys-muted'
              }`}
          >
            {group.type === 'owed' ? '+' : ''}
            {group.your_balance.toFixed(2)} USDC
          </span>
        </div>
      </div>

      {/* Hover actions */}
      <div className="absolute inset-0 bg-sys-bg/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 z-20">
        <button className="px-4 py-2 bg-sys-text text-sys-bg text-sm font-medium rounded-lg hover:scale-105 transition-transform">
          View Details
        </button>
        <button className="px-4 py-2 bg-sys-gray/10 text-sys-text text-sm font-medium rounded-lg border border-sys-gray/20 hover:scale-105 transition-transform flex items-center gap-2">
          <ArrowRightLeft className="w-4 h-4" /> Settle Up
        </button>
      </div>
    </motion.div>
  );
}