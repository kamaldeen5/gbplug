'use client';

import React, { useState, useEffect } from 'react';
import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { PurchaseCard } from '@/components/PurchaseCard';
import { TrustBadges } from '@/components/TrustBadges';
import { PaymentModal } from '@/components/PaymentModal';
import { PWAInstallPrompt } from '@/components/PWAInstallPrompt';
import { ReferralBanner } from '@/components/ReferralBanner';
import { Footer } from '@/components/Footer';
import { NETWORKS, Network, BundleOption } from '@/data/bundles';

export default function Home() {
  const [isDark, setIsDark] = useState<boolean>(true);
  const [selectedNetwork, setSelectedNetwork] = useState<Network>(NETWORKS[0]); // MTN default
  const [selectedBundle, setSelectedBundle] = useState<BundleOption | null>(null);
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [isPaymentOpen, setIsPaymentOpen] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Sync dark class and capture ?ref referral parameter
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      document.body.style.backgroundColor = '#070D18';
    } else {
      document.documentElement.classList.remove('dark');
      document.body.style.backgroundColor = '#F8FAFC';
    }

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const ref = params.get('ref');
      if (ref) {
        const cleanRef = ref.trim().toUpperCase();
        document.cookie = `gbplug_ref=${encodeURIComponent(cleanRef)}; path=/; max-age=2592000; SameSite=Lax`;
        try {
          localStorage.setItem('gbplug_ref', cleanRef);
        } catch {}
      }
    }
  }, [isDark]);

  const handleToggleTheme = () => {
    setIsDark((prev) => !prev);
  };

  const handleBuyNow = () => {
    if (!selectedBundle) {
      setErrorMsg('Please select a data bundle first.');
      setTimeout(() => setErrorMsg(null), 3000);
      return;
    }
    const cleanPhone = phoneNumber.replace(/\D/g, '');
    if (cleanPhone.length !== 10 || !cleanPhone.startsWith('0')) {
      setErrorMsg('Please enter a valid 10-digit Ghana phone number (e.g. 024 123 4567).');
      setTimeout(() => setErrorMsg(null), 3000);
      return;
    }

    setErrorMsg(null);
    setIsPaymentOpen(true);
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-200 flex flex-col justify-between ${
        isDark ? 'bg-[#070D18] text-white' : 'bg-[#F8FAFC] text-slate-900'
      }`}
    >
      {/* Top Header */}
      <Header
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
      />

      {/* MTN service notice */}
      <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 md:px-8">
        <div
          role="status"
          aria-live="polite"
          className="flex items-start sm:items-center gap-2.5 rounded-xl border border-amber-400/20 bg-amber-400/[0.07] px-3.5 py-3 sm:px-4 sm:py-3 text-amber-100/90"
        >
          <span className="mt-1.5 sm:mt-0 h-2 w-2 shrink-0 rounded-full bg-amber-400" aria-hidden="true" />
          <p className="text-xs sm:text-[13px] leading-relaxed tracking-tight">
            <span className="font-bold text-amber-300">MTN data is temporarily unavailable.</span>{' '}
            We’re working to restore it soon and make data delivery faster. Thanks for your patience.
          </p>
        </div>
      </div>

      {/* Main Content Area: Responsive 1-col on mobile, 2-col on Fold/Tablet/PC */}
      <main className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 md:px-8 py-2 sm:py-6 md:py-8 flex-1 flex flex-col justify-center">
        {/* Error notification */}
        {errorMsg && (
          <div className="max-w-md mx-auto md:max-w-none w-full mb-3 p-2.5 sm:p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-semibold tracking-tight animate-pulse text-center">
            {errorMsg}
          </div>
        )}

        {/* Responsive Grid: 1-col on phone, 2-col on fold/tablet/desktop */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 sm:gap-6 md:gap-8 lg:gap-12 xl:gap-16 items-center">
          <div className="md:col-span-6 lg:col-span-6 xl:col-span-7 flex flex-col justify-center">
            <Hero isDark={isDark} />
          </div>

          {/* Right Column: Form Card */}
          <div className="md:col-span-6 lg:col-span-6 xl:col-span-5 w-full max-w-md mx-auto md:max-w-none">
            <PurchaseCard
              isDark={isDark}
              selectedNetwork={selectedNetwork}
              setSelectedNetwork={setSelectedNetwork}
              selectedBundle={selectedBundle}
              setSelectedBundle={setSelectedBundle}
              phoneNumber={phoneNumber}
              setPhoneNumber={setPhoneNumber}
              onBuyNow={handleBuyNow}
            />
            <ReferralBanner isDark={isDark} />
          </div>
        </div>
      </main>

      {/* Universal Compliance Footer */}
      <Footer isDark={isDark} />

      {/* PWA Install Prompt Banner */}
      <PWAInstallPrompt isDark={isDark} />

      {/* Payment / Order Confirmation Modal */}
      {selectedBundle && (
        <PaymentModal
          isOpen={isPaymentOpen}
          onClose={() => setIsPaymentOpen(false)}
          isDark={isDark}
          network={selectedNetwork}
          bundle={selectedBundle}
          phoneNumber={phoneNumber}
        />
      )}
    </div>
  );
}
