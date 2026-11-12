'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Lock,
  RefreshCw,
  Zap,
  AlertTriangle,
  CheckCircle2,
  Send,
  LogOut,
  Smartphone,
  Copy,
  Check,
  Wallet,
  CreditCard,
  PiggyBank,
  Bell,
  BellRing,
  CheckCheck,
  X,
  Trash2,
  Gift,
  Users,
  ChevronDown,
  ChevronUp,
  Search,
  ExternalLink,
  Award,
  Clock,
} from 'lucide-react';
import { REGULAR_MTN_PACKAGES } from '@/data/bundles';
import { WhatsAppIcon, GBPlugLogo } from '@/components/NetworkLogos';

interface AdminOrder {
  id: string;
  reference: string;
  orderId?: string | null;
  recipient: string;
  bundleName: string;
  bundleGb: number;
  amountPaid: number;
  serviceType: string;
  status: string;
  failureReason?: string | null;
  paidAt: string;
  customerCode?: string;
}

interface WalletData {
  balance: number;
  currency: string;
  spent: number;
  as_of: string;
}

interface ChartPoint {
  date: string;
  revenue: number;
  profit: number;
  orders: number;
}

interface ReferredFriendAdmin {
  phone: string;
  maskedPhone: string;
  cumulativeGb: number;
  targetGb: number;
  status: 'in_progress' | 'reward_delivered';
  rewardOrderId?: string;
  rewardDeliveredAt?: string;
  rewardFailureReason?: string;
  purchases: Array<{
    orderId: string;
    reference: string;
    bundleGb: number;
    timestamp: string;
  }>;
}

interface ReferrerAdminRecord {
  phone: string;
  referralCode: string;
  createdAt: string;
  rewardsEarned: number;
  totalEligibleGb: number;
  referredFriendsCount: number;
  referredCustomers: ReferredFriendAdmin[];
}

interface ReferralStats {
  totalReferrers: number;
  totalReferredCustomers: number;
  totalRewardsDelivered: number;
  totalEligibleGb: number;
}

export default function SecretOpsPage() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [pinInput, setPinInput] = useState<string>('');
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string>('');

  // Tab navigation state: 'ops' | 'referrals'
  const [activeTab, setActiveTab] = useState<'ops' | 'referrals'>('ops');

  // Referrals state
  const [referralStats, setReferralStats] = useState<ReferralStats | null>(null);
  const [referrers, setReferrers] = useState<ReferrerAdminRecord[]>([]);
  const [referralLoading, setReferralLoading] = useState<boolean>(false);
  const [isReconciling, setIsReconciling] = useState<boolean>(false);
  const [expandedReferrerPhone, setExpandedReferrerPhone] = useState<string | null>(null);
  const [expandedCustomerPhone, setExpandedCustomerPhone] = useState<string | null>(null);
  const [referralSearch, setReferralSearch] = useState<string>('');

  const [actionNeededOrders, setActionNeededOrders] = useState<AdminOrder[]>([]);
  const [allOrders, setAllOrders] = useState<AdminOrder[]>([]);
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [chartData, setChartData] = useState<ChartPoint[]>([]);
  const [totalRevenue, setTotalRevenue] = useState<number>(0);
  const [netProfit, setNetProfit] = useState<number>(0);
  const [profitMargin, setProfitMargin] = useState<number>(0);
  const [totalOrders, setTotalOrders] = useState<number>(0);

  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [copiedPhone, setCopiedPhone] = useState<string | null>(null);

  // Dismissed Action Needed orders
  const [dismissedOrderRefs, setDismissedOrderRefs] = useState<string[]>([]);

  // Notification bell state
  const [isNotifOpen, setIsNotifOpen] = useState<boolean>(false);
  const [readNotifIds, setReadNotifIds] = useState<string[]>([]);
  const notifRef = React.useRef<HTMLDivElement>(null);

  // Manual dispatch form state
  const [manualPhone, setManualPhone] = useState<string>('');
  const [manualGb, setManualGb] = useState<number>(1);
  const [dispatchingId, setDispatchingId] = useState<string | null>(null);
  const [dispatchSuccessMsg, setDispatchSuccessMsg] = useState<string | null>(null);
  const [dispatchErrorMsg, setDispatchErrorMsg] = useState<string | null>(null);


  const fetchData = useCallback(async (token?: string, isSilent = false) => {
    const activeToken = token || localStorage.getItem('gbplug_admin_token');
    if (!activeToken) return;

    if (!isSilent) setRefreshing(true);
    try {
      const [ordersRes, statsRes, referralsRes] = await Promise.all([
        fetch('/api/admin/orders', {
          headers: { Authorization: `Bearer ${activeToken}` },
          cache: 'no-store',
        }),
        fetch('/api/admin/stats', {
          headers: { Authorization: `Bearer ${activeToken}` },
          cache: 'no-store',
        }),
        fetch('/api/admin/referrals', {
          headers: { Authorization: `Bearer ${activeToken}` },
          cache: 'no-store',
        }),
      ]);

      if (ordersRes.status === 401 || statsRes.status === 401 || referralsRes.status === 401) {
        setIsAuthenticated(false);
        localStorage.removeItem('gbplug_admin_token');
        return;
      }

      if (ordersRes.ok) {
        const oData = await ordersRes.json();
        if (oData.success) {
          let dismissedList: string[] = [];
          try {
            const raw = localStorage.getItem('gbplug_admin_dismissed_orders');
            if (raw) dismissedList = JSON.parse(raw);
          } catch {}

          const activeActionNeeded = (oData.actionNeeded || []).filter(
            (o: AdminOrder) => !dismissedList.includes(o.reference) && !dismissedList.includes(o.id)
          );
          setActionNeededOrders(activeActionNeeded);
          setAllOrders(oData.allOrders || []);
        }
      }

      if (statsRes.ok) {
        const sData = await statsRes.json();
        if (sData.success) {
          if (sData.wallet) setWallet(sData.wallet);
          if (sData.chartData) setChartData(sData.chartData);
          if (typeof sData.totalRevenue === 'number') setTotalRevenue(sData.totalRevenue);
          if (typeof sData.netProfit === 'number') setNetProfit(sData.netProfit);
          if (typeof sData.profitMargin === 'number') setProfitMargin(sData.profitMargin);
          if (typeof sData.totalOrders === 'number') setTotalOrders(sData.totalOrders);
        }
      }

      if (referralsRes.ok) {
        const rData = await referralsRes.json();
        if (rData.success) {
          if (rData.stats) setReferralStats(rData.stats);
          if (rData.referrers) setReferrers(rData.referrers);
        }
      }
    } catch (err) {
      console.error('Fetch admin data error:', err);
    } finally {
      if (!isSilent) setRefreshing(false);
    }
  }, []);


  useEffect(() => {
    const savedToken = localStorage.getItem('gbplug_admin_token');
    if (savedToken) {
      setIsAuthenticated(true);
      fetchData(savedToken);
    }
  }, [fetchData]);

  // Real-time background sync: poll every 12 seconds and instantly on tab focus
  useEffect(() => {
    if (!isAuthenticated) return;

    const interval = setInterval(() => {
      fetchData(undefined, true);
    }, 12000);

    const handleFocus = () => {
      fetchData(undefined, true);
    };

    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
    };
  }, [isAuthenticated, fetchData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinInput.trim()) return;

    setAuthLoading(true);
    setAuthError('');

    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: pinInput.trim() }),
      });

      const data = await res.json();

      if (res.ok && data.success && data.token) {
        localStorage.setItem('gbplug_admin_token', data.token);
        setIsAuthenticated(true);
        setPinInput('');
        fetchData(data.token);
      } else {
        setAuthError(data.error || 'Incorrect secret PIN');
      }
    } catch {
      setAuthError('Connection failed');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('gbplug_admin_token');
    setIsAuthenticated(false);
  };

  const handleReconcileReferrals = async () => {
    const activeToken = localStorage.getItem('gbplug_admin_token');
    if (!activeToken || isReconciling) return;
    setIsReconciling(true);
    setDispatchSuccessMsg(null);
    setDispatchErrorMsg(null);
    try {
      const res = await fetch('/api/admin/referrals', {
        method: 'POST',
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (data.stats) setReferralStats(data.stats);
        if (data.referrers) setReferrers(data.referrers);
        const rec = data.reconciliation;
        setDispatchSuccessMsg(
          `Reconciliation complete: ${rec?.reconciledBuyers ?? 0} buyer(s) updated, ${rec?.newCredits ?? 0} purchase(s) credited, ${rec?.rewardsDelivered ?? 0} reward(s) dispatched!`
        );
      } else {
        setDispatchErrorMsg(data.error || 'Failed to reconcile referrals');
      }
    } catch (err: any) {
      setDispatchErrorMsg('Reconciliation network error: ' + err.message);
    } finally {
      setIsReconciling(false);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPhone(text);
    setTimeout(() => setCopiedPhone(null), 2000);
  };

  const handleDispatchRegular = async (
    recipient: string,
    bundleGb: number,
    targetIdKey?: string,
    reference?: string,
    customerCode?: string
  ) => {
    const activeToken = localStorage.getItem('gbplug_admin_token');
    if (!activeToken) return;

    const actionKey = targetIdKey || recipient;
    setDispatchingId(actionKey);
    setDispatchSuccessMsg(null);
    setDispatchErrorMsg(null);

    try {
      const res = await fetch('/api/admin/dispatch', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${activeToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          recipient,
          bundleGb,
          reference,
          customerCode,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setDispatchSuccessMsg(data.message || `Dispatched ${bundleGb} GB to ${recipient}!`);
        setActionNeededOrders((prev) => prev.filter((o) => o.id !== targetIdKey && o.reference !== targetIdKey));
        fetchData();
      } else {
        setDispatchErrorMsg(data.error || 'Dispatch failed on DataSika');
      }
    } catch (err: any) {
      setDispatchErrorMsg(err.message || 'Network error executing dispatch');
    } finally {
      setDispatchingId(null);
    }
  };

  const handleDeleteActionNeeded = async (order: AdminOrder) => {
    const targetRef = order.reference || order.id;
    if (!targetRef) return;

    // 1. Instantly remove from UI
    setActionNeededOrders((prev) => prev.filter((o) => o.reference !== targetRef && o.id !== targetRef));
    setDismissedOrderRefs((prev) => [...prev, targetRef]);

    // 2. Persist dismissed reference in localStorage
    try {
      const raw = localStorage.getItem('gbplug_admin_dismissed_orders');
      const list: string[] = raw ? JSON.parse(raw) : [];
      if (!list.includes(targetRef)) {
        list.push(targetRef);
        localStorage.setItem('gbplug_admin_dismissed_orders', JSON.stringify(list.slice(-300)));
      }
    } catch {}

    setDispatchSuccessMsg(`Entry for ${formatPhone(order.recipient)} removed from Action Needed.`);

    // 3. Notify backend API
    try {
      const activeToken = localStorage.getItem('gbplug_admin_token');
      if (activeToken) {
        await fetch('/api/admin/orders/dismiss', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${activeToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            reference: targetRef,
            customerCode: order.customerCode,
          }),
        });
      }
    } catch (err) {
      console.error('Error syncing order dismissal:', err);
    }
  };

  const formatPhone = (p: string) => {
    let raw = (p || '').replace(/\D/g, '');
    if (raw.startsWith('233') && raw.length === 12) {
      raw = '0' + raw.slice(3);
    }
    if (raw.length === 10) {
      return `${raw.slice(0, 3)} ${raw.slice(3, 6)} ${raw.slice(6)}`;
    }
    return p;
  };

  const formatDateTime = (dateStr?: string) => {
    if (!dateStr) return 'N/A';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return (
        d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) +
        ' · ' +
        d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      );
    } catch {
      return dateStr;
    }
  };

  const filteredReferrers = React.useMemo(() => {
    if (!referralSearch.trim()) return referrers;
    const q = referralSearch.toLowerCase().trim();
    return referrers.filter(
      (r) =>
        r.phone.toLowerCase().includes(q) ||
        r.referralCode.toLowerCase().includes(q) ||
        (r.referredCustomers || []).some((c) => c.phone.toLowerCase().includes(q))
    );
  }, [referrers, referralSearch]);


  const formatNotifTime = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return 'Just now';
      return (
        d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) +
        ' · ' +
        d.toLocaleDateString([], { month: 'short', day: 'numeric' })
      );
    } catch {
      return 'Just now';
    }
  };

  // Hydrate read notification IDs and dismissed orders from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('gbplug_admin_read_notifs');
      if (saved) {
        setReadNotifIds(JSON.parse(saved));
      }
      const dismissedSaved = localStorage.getItem('gbplug_admin_dismissed_orders');
      if (dismissedSaved) {
        setDismissedOrderRefs(JSON.parse(dismissedSaved));
      }
    } catch {}
  }, []);

  // Close notifications dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Compute live notifications from all orders
  const notifications = React.useMemo(() => {
    return allOrders
      .filter((o) => {
        const isDismissed = dismissedOrderRefs.includes(o.reference) || dismissedOrderRefs.includes(o.id);
        const isActionNeeded = o.status === 'refunded' || !!o.failureReason;
        if (isDismissed && isActionNeeded) return false;
        return true;
      })
      .map((o) => {
        const isActionNeeded = o.status === 'refunded' || !!o.failureReason;
        const isDelivered = o.status === 'delivered';
        const timeMs = new Date(o.paidAt).getTime() || Date.now();

        let notifType: 'action_needed' | 'success' | 'new_order' = 'new_order';
        let title = `New Order: ${o.bundleName}`;
        let detail = `GHS ${o.amountPaid.toFixed(2)} received for ${formatPhone(o.recipient)}`;

        if (isActionNeeded) {
          notifType = 'action_needed';
          title = `Action Needed: ${o.bundleName}`;
          detail = o.failureReason || `Refunded on gateway for ${formatPhone(o.recipient)}`;
        } else if (isDelivered) {
          notifType = 'success';
          title = `Delivered: ${o.bundleName}`;
          detail = `Successfully sent to ${formatPhone(o.recipient)}`;
        }

        return {
          id: `${o.reference}-${o.status}`,
          title,
          detail,
          time: formatNotifTime(o.paidAt),
          timestamp: timeMs,
          type: notifType,
          recipient: o.recipient,
          bundle: o.bundleName,
          reference: o.reference,
          status: o.status,
        };
      })
      .sort((a, b) => b.timestamp - a.timestamp);
  }, [allOrders, dismissedOrderRefs]);

  const unreadNotifs = notifications.filter((n) => !readNotifIds.includes(n.id));
  const unreadCount = unreadNotifs.length;
  const hasUnreadActionNeeded = unreadNotifs.some((n) => n.type === 'action_needed');

  const markAsRead = (id: string) => {
    setReadNotifIds((prev) => {
      if (prev.includes(id)) return prev;
      const updated = [...prev, id];
      try {
        localStorage.setItem('gbplug_admin_read_notifs', JSON.stringify(updated.slice(-300)));
      } catch {}
      return updated;
    });
  };

  const markAllAsRead = () => {
    const allIds = notifications.map((n) => n.id);
    setReadNotifIds((prev) => {
      const merged = Array.from(new Set([...prev, ...allIds]));
      try {
        localStorage.setItem('gbplug_admin_read_notifs', JSON.stringify(merged.slice(-300)));
      } catch {}
      return merged;
    });
  };

  // Max value for clean bar visualization
  const maxRevenue = chartData.length > 0 ? Math.max(...chartData.map((d) => d.revenue), 1) : 1;

  // ── 1. LOGIN PIN SCREEN ──
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#070D18] text-white flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-[#0C1524] border border-[#1A2942] rounded-3xl p-6 sm:p-8 shadow-2xl text-center">
          <div className="w-16 h-16 rounded-2xl bg-[#00C853]/15 border border-[#00C853]/30 flex items-center justify-center mx-auto mb-5 shadow-[0_0_20px_rgba(0,200,83,0.2)]">
            <Lock className="w-8 h-8 text-[#00C853]" />
          </div>

          <h1 className="text-xl font-black tracking-tight mb-1">GB Plug Operations</h1>
          <p className="text-xs text-slate-400 mb-6">Enter secret admin PIN to access dashboard</p>

          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Enter Password"
              className="w-full h-14 bg-[#070D18] border border-[#1E304D] rounded-2xl text-center text-lg sm:text-xl font-bold tracking-wider text-white placeholder-slate-600 focus:outline-none focus:border-[#00C853] focus:ring-2 focus:ring-[#00C853]/30"
              autoFocus
            />

            {authError && (
              <p className="text-xs font-semibold text-rose-400 bg-rose-950/40 border border-rose-800/50 py-2 px-3 rounded-xl">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full h-13 bg-[#00C853] hover:bg-[#00B74A] active:bg-[#009E40] text-white font-bold text-base rounded-2xl shadow-lg transition-all transform active:scale-98 cursor-pointer disabled:opacity-50"
            >
              {authLoading ? 'Verifying...' : 'Unlock Dashboard'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ── 2. MAIN OPERATIONS DASHBOARD ──
  return (
    <div className="min-h-screen bg-[#070D18] text-white pb-16">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-[#070D18]/90 backdrop-blur-md border-b border-[#15233A] px-4 py-3 sm:py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <GBPlugLogo dark={true} className="shrink-0" />
            <div className="h-5 w-px bg-slate-700/60 hidden sm:block" />
            <span className="text-xs sm:text-sm font-black tracking-wider uppercase text-slate-300">
              Ops
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Notification Bell Dropdown */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setIsNotifOpen((prev) => !prev)}
                className={`relative p-2 rounded-xl bg-[#0E1B2E] border transition-all cursor-pointer ${
                  isNotifOpen
                    ? 'text-white border-[#00C853]/60 bg-[#00C853]/10'
                    : 'border-[#1A2E4C] text-slate-200 hover:text-white hover:bg-white/5 active:scale-95'
                }`}
                title="Notifications"
              >
                {unreadCount > 0 ? (
                  <BellRing
                    className={`w-4 h-4 ${
                      hasUnreadActionNeeded ? 'text-amber-400 animate-bounce' : 'text-[#00C853]'
                    }`}
                  />
                ) : (
                  <Bell className="w-4 h-4" />
                )}
                {unreadCount > 0 && (
                  <span
                    className={`absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 text-[10px] font-black rounded-full flex items-center justify-center text-black shadow-lg ${
                      hasUnreadActionNeeded ? 'bg-amber-400' : 'bg-[#00C853]'
                    }`}
                  >
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </button>

              {/* Dropdown Menu */}
              {isNotifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 max-h-[460px] bg-[#0C1524] border border-[#1E3456] rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
                  {/* Dropdown Header */}
                  <div className="p-3 sm:p-3.5 border-b border-[#1A2E4C] flex items-center justify-between bg-[#080E1A]">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black uppercase tracking-wider text-slate-200">
                        Notifications
                      </span>
                      {unreadCount > 0 && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#00C853]/20 text-[#00C853] border border-[#00C853]/30">
                          {unreadCount} new
                        </span>
                      )}
                    </div>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllAsRead}
                        className="text-[11px] font-bold text-slate-400 hover:text-[#00C853] flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Mark all read
                      </button>
                    )}
                  </div>

                  {/* Dropdown List */}
                  <div className="overflow-y-auto divide-y divide-[#15233A] flex-1 max-h-[380px]">
                    {notifications.length === 0 ? (
                      <div className="py-10 px-4 text-center">
                        <Bell className="w-8 h-8 text-slate-600 mx-auto mb-2 opacity-50" />
                        <p className="text-xs text-slate-400 font-medium">No notifications yet</p>
                      </div>
                    ) : (
                      notifications.map((n) => {
                        const isRead = readNotifIds.includes(n.id);
                        return (
                          <div
                            key={n.id}
                            className={`p-3 sm:p-3.5 transition-colors flex items-start justify-between gap-3 ${
                              isRead
                                ? 'bg-transparent opacity-65 hover:opacity-100'
                                : n.type === 'action_needed'
                                ? 'bg-amber-500/5 border-l-2 border-l-amber-400'
                                : 'bg-[#00C853]/5 border-l-2 border-l-[#00C853]'
                            }`}
                          >
                            <div className="flex items-start gap-2.5 min-w-0 flex-1">
                              <div className="shrink-0 mt-0.5">
                                {n.type === 'action_needed' ? (
                                  <div className="w-7 h-7 rounded-lg bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-400">
                                    <AlertTriangle className="w-3.5 h-3.5" />
                                  </div>
                                ) : n.type === 'success' ? (
                                  <div className="w-7 h-7 rounded-lg bg-emerald-400/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                  </div>
                                ) : (
                                  <div className="w-7 h-7 rounded-lg bg-cyan-400/15 border border-cyan-400/30 flex items-center justify-center text-cyan-400">
                                    <Zap className="w-3.5 h-3.5" />
                                  </div>
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-1 mb-0.5">
                                  <h4
                                    className={`text-xs font-bold truncate ${
                                      n.type === 'action_needed' ? 'text-amber-300' : 'text-slate-200'
                                    }`}
                                  >
                                    {n.title}
                                  </h4>
                                  <span className="text-[10px] text-slate-500 shrink-0 font-medium">
                                    {n.time}
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-400 leading-tight line-clamp-2 mb-1">
                                  {n.detail}
                                </p>
                                <div className="text-[10px] font-mono text-slate-500 truncate">
                                  Ref: {n.reference}
                                </div>
                              </div>
                            </div>
                            {!isRead && (
                              <button
                                onClick={() => markAsRead(n.id)}
                                className="shrink-0 p-1.5 rounded-lg text-slate-400 hover:text-[#00C853] hover:bg-[#00C853]/10 transition-colors cursor-pointer"
                                title="Mark as read"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => fetchData()}
              disabled={refreshing}
              className="p-2 rounded-xl bg-[#0E1B2E] border border-[#1A2E4C] text-slate-200 hover:text-white hover:bg-white/5 active:scale-95 transition-all cursor-pointer"
              title="Refresh Data"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-[#00C853]' : ''}`} />
            </button>
            <button
              onClick={handleLogout}
              className="p-2 rounded-xl bg-[#0E1B2E] border border-[#1A2E4C] text-slate-400 hover:text-rose-400 active:scale-95 transition-all cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-4 sm:pt-6 space-y-6">
        {/* Alerts Banner */}
        {dispatchSuccessMsg && (
          <div className="p-3.5 rounded-2xl bg-emerald-950/60 border border-emerald-500/50 text-emerald-200 text-xs font-semibold flex items-center justify-between gap-2 shadow-lg">
            <span>{dispatchSuccessMsg}</span>
            <button onClick={() => setDispatchSuccessMsg(null)} className="text-emerald-400 hover:text-white font-bold text-sm">✕</button>
          </div>
        )}
        {dispatchErrorMsg && (
          <div className="p-3.5 rounded-2xl bg-rose-950/60 border border-rose-500/50 text-rose-200 text-xs font-semibold flex items-center justify-between gap-2 shadow-lg">
            <span>{dispatchErrorMsg}</span>
            <button onClick={() => setDispatchErrorMsg(null)} className="text-rose-400 hover:text-white font-bold text-sm">✕</button>
          </div>
        )}

        {/* Tab Navigation Switcher */}
        <div className="flex items-center gap-2 border-b border-[#15233A] pb-3">
          <button
            onClick={() => setActiveTab('ops')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs tracking-tight transition-all cursor-pointer ${
              activeTab === 'ops'
                ? 'bg-[#00C853] text-white shadow-[0_0_15px_rgba(0,200,83,0.3)]'
                : 'bg-[#0C1524] text-slate-400 hover:text-white border border-[#16253C]'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>Operations & Orders</span>
            {actionNeededOrders.length > 0 && (
              <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-black bg-amber-400 text-black">
                {actionNeededOrders.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('referrals')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs tracking-tight transition-all cursor-pointer ${
              activeTab === 'referrals'
                ? 'bg-[#00C853] text-white shadow-[0_0_15px_rgba(0,200,83,0.3)]'
                : 'bg-[#0C1524] text-slate-400 hover:text-white border border-[#16253C]'
            }`}
          >
            <Gift className="w-4 h-4" />
            <span>Referral Program</span>
            {referralStats && referralStats.totalReferrers > 0 && (
              <span
                className={`ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                  activeTab === 'referrals'
                    ? 'bg-black/40 text-white'
                    : 'bg-[#00C853]/20 text-[#00C853]'
                }`}
              >
                {referralStats.totalReferrers}
              </span>
            )}
          </button>
        </div>

        {activeTab === 'ops' ? (
          <>
            {/* ── TOP SECTION 1: ACTION NEEDED (REFUNDED ORDERS) ── */}
            <section>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-400" />
                  <h2 className="text-base font-extrabold tracking-tight">
                    Action Needed (Refunded Orders)
                  </h2>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    actionNeededOrders.length > 0
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {actionNeededOrders.length}
                </span>
              </div>

              {actionNeededOrders.length === 0 ? (
                <div className="bg-[#0C1524] border border-[#16253C] rounded-2xl p-6 text-center">
                  <CheckCircle2 className="w-8 h-8 text-[#00C853] mx-auto mb-2 opacity-80" />
                  <p className="text-xs font-bold text-slate-300">All clear! No refunded or stuck orders.</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">Every customer order is successfully processed.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {actionNeededOrders.map((order) => {
                    const matchedPkg = REGULAR_MTN_PACKAGES.find((p) => p.gb === order.bundleGb) || REGULAR_MTN_PACKAGES[0];
                    const isDispatching = dispatchingId === order.id || dispatchingId === order.reference;

                    return (
                      <div
                        key={order.id || order.reference}
                        className="bg-[#0C1524] border-2 border-amber-500/40 rounded-2xl p-4 sm:p-5 shadow-xl transition-all"
                      >
                        {/* Top Row: Customer Phone & Paid Amount */}
                        <div className="flex items-start justify-between gap-3 mb-2.5">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-base sm:text-lg font-black text-white tracking-tight font-mono">
                                {formatPhone(order.recipient)}
                              </span>
                              <button
                                onClick={() => handleCopy(order.recipient)}
                                className="p-1 rounded-md bg-[#16253C] text-slate-300 hover:text-white active:scale-95"
                                title="Copy number"
                              >
                                {copiedPhone === order.recipient ? <Check className="w-3.5 h-3.5 text-[#00C853]" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                            <span className="text-[11px] text-slate-400 block mt-0.5">
                              Paid GH₵ {order.amountPaid.toFixed(2)} • {new Date(order.paidAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>

                          <div className="text-right flex items-center gap-2">
                            <span className="inline-block px-2.5 py-1 bg-amber-500/15 border border-amber-500/30 text-amber-300 font-extrabold text-xs rounded-xl">
                              {order.bundleName}
                            </span>
                            <button
                              onClick={() => handleDeleteActionNeeded(order)}
                              className="p-1.5 rounded-lg bg-[#16253C] hover:bg-rose-950/60 border border-[#1E3456] hover:border-rose-500/50 text-slate-400 hover:text-rose-400 transition-all cursor-pointer"
                              title="Delete from Action Needed"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Failure / Refund Info */}
                        <div className="bg-[#121E31] rounded-xl p-2.5 mb-3.5 text-xs text-amber-200/90 border border-amber-500/20">
                          <span className="font-bold">⚠️ Action Required / Refunded:</span> {order.failureReason || 'Wholesale order flagged or refunded to DataSika balance.'}
                        </div>

                        {/* Action Buttons Row */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <button
                            onClick={() =>
                              handleDispatchRegular(
                                order.recipient,
                                order.bundleGb,
                                order.id || order.reference,
                                order.reference,
                                order.customerCode
                              )
                            }
                            disabled={isDispatching}
                            className="h-11 bg-[#00C853] hover:bg-[#00B74A] active:bg-[#009E40] text-white font-bold text-xs tracking-tight rounded-xl shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 transition-all"
                          >
                            <Zap className="w-4 h-4 fill-current" />
                            <span>
                              {isDispatching ? 'Dispatching...' : `Dispatch MTN (${order.bundleGb} GB)`}
                            </span>
                          </button>

                          <a
                            href={`https://wa.me/233${order.recipient.replace(/\D/g, '').slice(-9)}?text=${encodeURIComponent(
                              `Hello! We noticed a brief delay with your ${order.bundleName} bundle delivery to ${order.recipient}. We have just expedited it to you now.`
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="h-11 bg-[#101F33] hover:bg-[#162A45] text-slate-200 border border-[#1E3456] font-semibold text-xs tracking-tight rounded-xl flex items-center justify-center gap-2 transition-all"
                          >
                            <WhatsAppIcon className="w-3.5 h-3.5 text-[#00C853] fill-current" />
                            <span>WhatsApp</span>
                          </a>

                          <button
                            onClick={() => handleDeleteActionNeeded(order)}
                            className="h-11 bg-[#16253C]/80 hover:bg-rose-950/70 border border-[#1E3456] hover:border-rose-500/50 text-slate-300 hover:text-rose-300 font-semibold text-xs tracking-tight rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
                            title="Remove from Action Needed"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                            <span>Delete Entry</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* ── TOP SECTION 2: QUICK MANUAL DISPATCH TOOL ── */}
            <section className="bg-[#0C1524] border border-[#16253C] rounded-2xl p-4 sm:p-5">
              <div className="flex items-center gap-2 mb-3">
                <Smartphone className="w-4 h-4 text-[#00C853]" />
                <h2 className="text-sm font-extrabold tracking-tight">Manual Instant Dispatch (Normal MTN)</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">Recipient Number</label>
                  <input
                    type="tel"
                    value={manualPhone}
                    onChange={(e) => setManualPhone(e.target.value)}
                    placeholder="e.g. 0531310088"
                    className="w-full h-11 px-3 bg-[#070D18] border border-[#1A2C46] rounded-xl text-sm font-bold text-white focus:outline-none focus:border-[#00C853]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">Bundle Size</label>
                  <select
                    value={manualGb}
                    onChange={(e) => setManualGb(Number(e.target.value))}
                    className="w-full h-11 px-3 bg-[#070D18] border border-[#1A2C46] rounded-xl text-sm font-bold text-white focus:outline-none focus:border-[#00C853]"
                  >
                    {REGULAR_MTN_PACKAGES.map((pkg) => (
                      <option key={pkg.gb} value={pkg.gb}>
                        {pkg.name} (Cost: GH₵ {pkg.cost.toFixed(2)})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-end">
                  <button
                    onClick={() => handleDispatchRegular(manualPhone, manualGb, 'manual-custom')}
                    disabled={!manualPhone || dispatchingId === 'manual-custom'}
                    className="w-full h-11 bg-[#00C853] hover:bg-[#00B74A] active:bg-[#009E40] text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer shadow-md"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{dispatchingId === 'manual-custom' ? 'Sending...' : 'Send Normal Data'}</span>
                  </button>
                </div>
              </div>
            </section>

            {/* ── SECTION: BALANCES & REAL-TIME PROFIT CARDS ── */}
            <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* DataSika Balance Card */}
              <div className="bg-[#0C1524] border border-[#1A3152] rounded-2xl p-4 sm:p-5 shadow-lg">
                <div className="flex items-center gap-2 mb-2 text-slate-400 text-xs font-bold uppercase tracking-wider">
                  <Wallet className="w-4 h-4 text-amber-400" />
                  <span>DataSika Wholesale</span>
                </div>
                <div className="text-2xl sm:text-3xl font-black text-white font-mono tracking-tight">
                  GH₵ {wallet ? Number(wallet.balance).toFixed(2) : '...'}
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Wholesale data spent: GH₵ {wallet ? Number(wallet.spent).toFixed(2) : '0.00'}
                </p>
              </div>

              {/* Paystack Gross Earnings Card */}
              <div className="bg-[#0C1524] border border-[#1A3152] rounded-2xl p-4 sm:p-5 shadow-lg">
                <div className="flex items-center gap-2 mb-2 text-slate-400 text-xs font-bold uppercase tracking-wider">
                  <CreditCard className="w-4 h-4 text-sky-400" />
                  <span>Paystack Revenue</span>
                </div>
                <div className="text-2xl sm:text-3xl font-black text-sky-300 font-mono tracking-tight">
                  GH₵ {totalRevenue.toFixed(2)}
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Gross from {totalOrders} customer orders
                </p>
              </div>

              {/* Real-Time Net Profit Card */}
              <div className="bg-gradient-to-br from-[#0B1E16] to-[#07130F] border border-emerald-500/40 rounded-2xl p-4 sm:p-5 shadow-lg relative overflow-hidden">
                <div className="flex items-center gap-2 mb-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                  <PiggyBank className="w-4 h-4 text-[#00C853]" />
                  <span>Net Profit Earned</span>
                </div>
                <div className="text-2xl sm:text-3xl font-black text-[#00C853] font-mono tracking-tight">
                  GH₵ {netProfit.toFixed(2)}
                </div>
                <p className="text-[11px] text-emerald-300/80 mt-1">
                  {profitMargin.toFixed(1)}% profit margin after fees and costs
                </p>
              </div>
            </section>

            {/* ── SECTION: REVENUE & PROFIT HISTORY ── */}
            <section className="bg-[#0C1524] border border-[#16253C] rounded-2xl p-5 shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-sm font-black tracking-tight text-white uppercase">Daily Revenue & Profit</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Every sale automatically recalculates your margins in real time.
                  </p>
                </div>
              </div>

              {/* Clean progress breakdown per day with revenue + net profit */}
              {chartData.length === 0 ? (
                <div className="py-8 text-center text-slate-500 text-xs font-semibold">
                  Loading financial breakdown...
                </div>
              ) : (
                <div className="space-y-3">
                  {chartData.map((d) => {
                    const pct = Math.max(Math.round((d.revenue / maxRevenue) * 100), 5);
                    const formattedDate = new Date(d.date).toLocaleDateString('en-GB', {
                      weekday: 'short',
                      day: 'numeric',
                      month: 'short',
                    });

                    return (
                      <div key={d.date} className="bg-[#070D18] border border-[#142640] rounded-xl p-3">
                        <div className="flex items-center justify-between text-xs mb-2">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white">{formattedDate}</span>
                            <span className="text-slate-500 text-[11px] font-mono">
                              ({d.orders} {d.orders === 1 ? 'order' : 'orders'})
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-slate-400 text-[11px] font-mono">
                              Revenue: GH₵ {d.revenue.toFixed(2)}
                            </span>
                            <span className="font-mono font-black text-[#00C853] text-sm">
                              Profit: GH₵ {d.profit.toFixed(2)}
                            </span>
                          </div>
                        </div>

                        {/* Clean Progress Bar */}
                        <div className="w-full h-2 bg-[#0C1726] rounded-full overflow-hidden">
                          <div
                            style={{ width: `${pct}%` }}
                            className="h-full bg-gradient-to-r from-[#00C853] to-[#4AFFA3] rounded-full transition-all duration-500"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        ) : (
          /* ── DEDICATED REFERRAL PROGRAM TAB ── */
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Top 4 Metrics Summary Cards */}
            <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {/* Registered Referrers */}
              <div className="bg-[#0C1524] border border-[#1A3152] rounded-2xl p-3.5 sm:p-4 shadow-lg">
                <div className="flex items-center gap-2 mb-1.5 text-slate-400 text-[11px] font-bold uppercase tracking-wider">
                  <Users className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Total Referrers</span>
                </div>
                <div className="text-xl sm:text-2xl font-black text-white font-mono tracking-tight">
                  {referralStats ? referralStats.totalReferrers : '...'}
                </div>
                <p className="text-[10px] text-slate-500 mt-0.5">Registered advocates</p>
              </div>

              {/* Friends Referred */}
              <div className="bg-[#0C1524] border border-[#1A3152] rounded-2xl p-3.5 sm:p-4 shadow-lg">
                <div className="flex items-center gap-2 mb-1.5 text-slate-400 text-[11px] font-bold uppercase tracking-wider">
                  <Smartphone className="w-3.5 h-3.5 text-sky-400" />
                  <span>Referred Friends</span>
                </div>
                <div className="text-xl sm:text-2xl font-black text-sky-300 font-mono tracking-tight">
                  {referralStats ? referralStats.totalReferredCustomers : '...'}
                </div>
                <p className="text-[10px] text-slate-500 mt-0.5">Attributed buyers</p>
              </div>

              {/* Rewards Delivered */}
              <div className="bg-[#0C1524] border border-[#1A3152] rounded-2xl p-3.5 sm:p-4 shadow-lg">
                <div className="flex items-center gap-2 mb-1.5 text-slate-400 text-[11px] font-bold uppercase tracking-wider">
                  <Gift className="w-3.5 h-3.5 text-amber-400" />
                  <span>Rewards Sent</span>
                </div>
                <div className="text-xl sm:text-2xl font-black text-amber-300 font-mono tracking-tight">
                  {referralStats ? `${referralStats.totalRewardsDelivered} GB` : '...'}
                </div>
                <p className="text-[10px] text-slate-500 mt-0.5">Free 1 GB rewards dispatched</p>
              </div>

              {/* Total Volume */}
              <div className="bg-[#0C1524] border border-[#1A3152] rounded-2xl p-3.5 sm:p-4 shadow-lg">
                <div className="flex items-center gap-2 mb-1.5 text-slate-400 text-[11px] font-bold uppercase tracking-wider">
                  <Zap className="w-3.5 h-3.5 text-[#00C853]" />
                  <span>Total Volume</span>
                </div>
                <div className="text-xl sm:text-2xl font-black text-[#00C853] font-mono tracking-tight">
                  {referralStats ? `${referralStats.totalEligibleGb} GB` : '...'}
                </div>
                <p className="text-[10px] text-slate-500 mt-0.5">Purchased by referred buyers</p>
              </div>
            </section>

            {/* Search and Filters Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={referralSearch}
                  onChange={(e) => setReferralSearch(e.target.value)}
                  placeholder="Search by phone, referral code, or friend number..."
                  className="w-full h-11 pl-10 pr-10 bg-[#0C1524] border border-[#1A2E4C] rounded-xl text-xs sm:text-sm font-medium text-white placeholder-slate-500 focus:outline-none focus:border-[#00C853]"
                />
                {referralSearch && (
                  <button
                    onClick={() => setReferralSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white text-xs font-bold"
                  >
                    ✕
                  </button>
                )}
              </div>
              <div className="flex items-center gap-3 shrink-0 self-center sm:self-auto">
                <span className="text-xs text-slate-400 font-medium">
                  Showing <span className="font-bold text-white">{filteredReferrers.length}</span> of {referrers.length} referrers
                </span>
                <button
                  onClick={handleReconcileReferrals}
                  disabled={isReconciling}
                  className="h-10 px-3 bg-[#101F33] hover:bg-[#162A45] active:bg-[#1A3152] border border-[#1E3456] text-xs font-bold text-slate-200 hover:text-white rounded-xl flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                  title="Reconcile and sync past purchases against customer transactions"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-[#00C853] ${isReconciling ? 'animate-spin' : ''}`} />
                  <span>{isReconciling ? 'Reconciling...' : 'Sync & Reconcile'}</span>
                </button>
              </div>
            </div>

            {/* Referrers Directory List */}
            {referralLoading && referrers.length === 0 ? (
              <div className="bg-[#0C1524] border border-[#16253C] rounded-2xl p-10 text-center">
                <RefreshCw className="w-6 h-6 text-[#00C853] animate-spin mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-300">Loading referral directory...</p>
              </div>
            ) : filteredReferrers.length === 0 ? (
              <div className="bg-[#0C1524] border border-[#16253C] rounded-2xl p-8 text-center">
                <Users className="w-8 h-8 text-slate-600 mx-auto mb-2 opacity-50" />
                <p className="text-xs font-bold text-slate-300">
                  {referralSearch ? 'No referrers match your search.' : 'No registered referrers yet.'}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Users who register on gbplug.com/refer will show up here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredReferrers.map((referrer) => {
                  const isExpanded = expandedReferrerPhone === referrer.phone;
                  const refLink = `https://gbplug.com/r/${referrer.referralCode}`;
                  const friends = referrer.referredCustomers || [];

                  return (
                    <div
                      key={referrer.phone}
                      className={`bg-[#0C1524] border rounded-2xl transition-all overflow-hidden ${
                        isExpanded
                          ? 'border-[#00C853]/60 shadow-[0_0_20px_rgba(0,200,83,0.1)]'
                          : 'border-[#16253C] hover:border-[#1E3456]'
                      }`}
                    >
                      {/* Referrer Header Card (Click to expand/collapse) */}
                      <div
                        onClick={() => setExpandedReferrerPhone(isExpanded ? null : referrer.phone)}
                        className="p-4 sm:p-5 cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 select-none"
                      >
                        {/* Left: Referrer Phone, Code, Date */}
                        <div className="flex items-start sm:items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00C853]/20 to-[#00C853]/5 border border-[#00C853]/30 flex items-center justify-center text-[#00C853] shrink-0 mt-0.5 sm:mt-0">
                            <Gift className="w-5 h-5" />
                          </div>

                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-base sm:text-lg font-black text-white font-mono">
                                {formatPhone(referrer.phone)}
                              </span>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleCopy(referrer.phone);
                                }}
                                className="p-1 rounded-md bg-[#16253C] text-slate-300 hover:text-white"
                                title="Copy phone"
                              >
                                {copiedPhone === referrer.phone ? (
                                  <Check className="w-3.5 h-3.5 text-[#00C853]" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                              <a
                                href={`https://wa.me/233${referrer.phone.slice(-9)}`}
                                target="_blank"
                                rel="noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="p-1 rounded-md bg-[#16253C] text-[#00C853] hover:text-emerald-300"
                                title="WhatsApp Referrer"
                              >
                                <WhatsAppIcon className="w-3.5 h-3.5 fill-current" />
                              </a>

                              {/* Referral Code Badge */}
                              <span className="px-2 py-0.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-[#00C853] font-mono text-xs font-black">
                                {referrer.referralCode}
                              </span>
                            </div>

                            <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-1">
                              <Clock className="w-3 h-3" />
                              <span>Registered: {formatDateTime(referrer.createdAt)}</span>
                            </div>
                          </div>
                        </div>

                        {/* Right: Metrics & Chevron */}
                        <div className="flex items-center justify-between sm:justify-end gap-2.5">
                          <div className="flex items-center gap-2">
                            <div className="px-2.5 py-1 rounded-xl bg-[#121E31] border border-[#1A2E4C] text-center">
                              <div className="text-[10px] text-slate-400 font-bold uppercase">Friends</div>
                              <div className="text-xs sm:text-sm font-black text-white font-mono">
                                {referrer.referredFriendsCount}
                              </div>
                            </div>

                            <div className="px-2.5 py-1 rounded-xl bg-[#121E31] border border-[#1A2E4C] text-center">
                              <div className="text-[10px] text-slate-400 font-bold uppercase">Rewards</div>
                              <div
                                className={`text-xs sm:text-sm font-black font-mono ${
                                  referrer.rewardsEarned > 0 ? 'text-[#00C853]' : 'text-slate-400'
                                }`}
                              >
                                {referrer.rewardsEarned} GB
                              </div>
                            </div>

                            <div className="px-2.5 py-1 rounded-xl bg-[#121E31] border border-[#1A2E4C] text-center">
                              <div className="text-[10px] text-slate-400 font-bold uppercase">Total GB</div>
                              <div className="text-xs sm:text-sm font-black text-sky-400 font-mono">
                                {referrer.totalEligibleGb} GB
                              </div>
                            </div>
                          </div>

                          <div className="p-1 rounded-lg bg-[#16253C] text-slate-400 shrink-0">
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4 text-white" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Expanded Section: Referred People Drilldown */}
                      {isExpanded && (
                        <div className="border-t border-[#16253C] bg-[#070D18]/70 p-4 sm:p-5 space-y-4">
                          {/* Quick Referral Link Banner */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-[#0C1524] border border-[#1A2E4C] rounded-xl p-3">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0">
                                Referral Link:
                              </span>
                              <span className="text-xs font-mono text-[#00C853] font-bold truncate">
                                {refLink}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                onClick={() => handleCopy(refLink)}
                                className="px-2.5 py-1 rounded-lg bg-[#16253C] hover:bg-[#1E3456] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                              >
                                {copiedPhone === refLink ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-[#00C853]" />
                                    <span>Copied!</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5 text-slate-300" />
                                    <span>Copy Link</span>
                                  </>
                                )}
                              </button>
                              <a
                                href={refLink}
                                target="_blank"
                                rel="noreferrer"
                                className="p-1.5 rounded-lg bg-[#16253C] hover:bg-[#1E3456] text-slate-300 hover:text-white transition-colors"
                                title="Open referral link in new tab"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            </div>
                          </div>

                          {/* Section Header */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Users className="w-4 h-4 text-[#00C853]" />
                              <h3 className="text-xs font-black uppercase tracking-wider text-slate-200">
                                Referred People & Progress ({friends.length})
                              </h3>
                            </div>
                            <span className="text-[11px] text-slate-500 font-medium">
                              Goal: 7 GB per friend = 1 GB reward
                            </span>
                          </div>

                          {/* Friends List */}
                          {friends.length === 0 ? (
                            <div className="bg-[#0C1524] border border-[#15233A] rounded-xl p-6 text-center">
                              <p className="text-xs text-slate-400 font-medium">
                                This referrer has not brought in any purchasing friends yet.
                              </p>
                              <p className="text-[11px] text-slate-500 mt-0.5">
                                When someone clicks their link and buys data, they will show up here.
                              </p>
                            </div>
                          ) : (
                            <div className="space-y-3">
                              {friends.map((friend) => {
                                const isRewardDelivered = friend.status === 'reward_delivered';
                                const progressPercent = Math.min(
                                  Math.round((friend.cumulativeGb / (friend.targetGb || 7)) * 100),
                                  100
                                );
                                const remainingGb = Math.max(
                                  0,
                                  Math.round(((friend.targetGb || 7) - friend.cumulativeGb) * 100) / 100
                                );
                                const isFriendPurchasesOpen =
                                  expandedCustomerPhone === `${referrer.phone}-${friend.phone}`;

                                return (
                                  <div
                                    key={friend.phone}
                                    className="bg-[#0C1524] border border-[#16253C] rounded-xl p-3.5 sm:p-4 space-y-3"
                                  >
                                    {/* Friend Row Top */}
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                      <div className="flex items-center gap-2">
                                        <span className="text-sm font-black text-white font-mono">
                                          {formatPhone(friend.phone)}
                                        </span>
                                        <button
                                          onClick={() => handleCopy(friend.phone)}
                                          className="p-1 rounded-md bg-[#16253C] text-slate-400 hover:text-white"
                                          title="Copy number"
                                        >
                                          {copiedPhone === friend.phone ? (
                                            <Check className="w-3 h-3 text-[#00C853]" />
                                          ) : (
                                            <Copy className="w-3 h-3" />
                                          )}
                                        </button>
                                        <a
                                          href={`https://wa.me/233${friend.phone.slice(-9)}`}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="p-1 rounded-md bg-[#16253C] text-[#00C853] hover:text-emerald-300"
                                          title="WhatsApp Customer"
                                        >
                                          <WhatsAppIcon className="w-3 h-3 fill-current" />
                                        </a>
                                      </div>

                                      {/* Status Badge */}
                                      <div>
                                        {isRewardDelivered ? (
                                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-[#00C853] border border-emerald-500/30">
                                            <CheckCircle2 className="w-3.5 h-3.5" />
                                            1 GB Reward Dispatched
                                          </span>
                                        ) : (
                                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                                            <Clock className="w-3.5 h-3.5" />
                                            In Progress ({remainingGb} GB left)
                                          </span>
                                        )}
                                      </div>
                                    </div>

                                    {/* Progress Bar & Label */}
                                    <div>
                                      <div className="flex items-center justify-between text-[11px] mb-1.5">
                                        <span className="text-slate-400 font-medium">
                                          Purchased:{' '}
                                          <strong className="text-white font-mono">
                                            {friend.cumulativeGb} GB
                                          </strong>{' '}
                                          / {friend.targetGb || 7} GB
                                        </span>
                                        <span className="font-mono font-bold text-white">
                                          {progressPercent}%
                                        </span>
                                      </div>

                                      <div className="w-full h-2.5 bg-[#070D18] rounded-full overflow-hidden border border-[#1A2E4C]">
                                        <div
                                          style={{ width: `${progressPercent}%` }}
                                          className={`h-full rounded-full transition-all duration-500 ${
                                            isRewardDelivered
                                              ? 'bg-gradient-to-r from-[#00C853] to-[#4AFFA3]'
                                              : 'bg-gradient-to-r from-amber-400 to-[#00C853]'
                                          }`}
                                        />
                                      </div>
                                    </div>

                                    {/* Reward Metadata (if delivered or failed) */}
                                    {isRewardDelivered && (
                                      <div className="text-[11px] bg-emerald-950/30 border border-emerald-500/20 rounded-lg p-2 text-emerald-300 flex items-center justify-between flex-wrap gap-1">
                                        <span>
                                          Delivered on: {formatDateTime(friend.rewardDeliveredAt)}
                                        </span>
                                        {friend.rewardOrderId && (
                                          <span className="font-mono text-[10px] text-emerald-400">
                                            Order #{friend.rewardOrderId}
                                          </span>
                                        )}
                                      </div>
                                    )}

                                    {friend.rewardFailureReason && !isRewardDelivered && (
                                      <div className="text-[11px] bg-rose-950/40 border border-rose-500/30 rounded-lg p-2 text-rose-300 flex items-center gap-1.5">
                                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-rose-400" />
                                        <span>Reward Notice: {friend.rewardFailureReason}</span>
                                      </div>
                                    )}

                                    {/* Purchases Breakdown Accordion */}
                                    {friend.purchases && friend.purchases.length > 0 && (
                                      <div>
                                        <button
                                          onClick={() =>
                                            setExpandedCustomerPhone(
                                              isFriendPurchasesOpen
                                                ? null
                                                : `${referrer.phone}-${friend.phone}`
                                            )
                                          }
                                          className="text-[11px] font-bold text-slate-400 hover:text-slate-200 flex items-center gap-1 cursor-pointer transition-colors"
                                        >
                                          {isFriendPurchasesOpen ? (
                                            <ChevronUp className="w-3.5 h-3.5" />
                                          ) : (
                                            <ChevronDown className="w-3.5 h-3.5" />
                                          )}
                                          <span>
                                            {friend.purchases.length}{' '}
                                            {friend.purchases.length === 1 ? 'Purchase' : 'Purchases'}{' '}
                                            Logged
                                          </span>
                                        </button>

                                        {isFriendPurchasesOpen && (
                                          <div className="mt-2 space-y-1.5 pl-2 border-l border-[#1A2E4C]">
                                            {friend.purchases.map((p, idx) => (
                                              <div
                                                key={p.reference || idx}
                                                className="text-[11px] bg-[#070D18] p-2 rounded-lg flex items-center justify-between font-mono"
                                              >
                                                <span className="text-slate-300 font-bold">
                                                  +{p.bundleGb} GB
                                                </span>
                                                <span className="text-slate-500 text-[10px]">
                                                  Ref: {p.reference.slice(0, 12)}...
                                                </span>
                                                <span className="text-slate-400 text-[10px]">
                                                  {formatDateTime(p.timestamp)}
                                                </span>
                                              </div>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

      </main>
    </div>
  );
}
