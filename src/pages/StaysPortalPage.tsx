import React from 'react';
import { SeoHead } from '../components/SeoHead';
import { ConstellationBg } from '../components/ConstellationBg';
import { BrowsePgsTab } from '../components/portal/BrowsePgsTab';

export const StaysPortalPage: React.FC = () => {
  return (
    <div className="relative min-h-screen">
      <SeoHead
        title="Browse Verified Student PGs Near LPU — Aura Hive Stay"
        description="Explore physically verified student PGs near LPU Jalandhar with real room photo galleries, safety scores, zero brokerage, and free guided visits."
        focusKeyword="PG rent and billing management portal"
      />

      <section className="relative overflow-hidden py-10 sm:py-14">
        <ConstellationBg />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#E2B45C]">
              Verified LPU Housing
            </span>
            <h1 className="mt-1.5 text-3xl sm:text-4xl font-extrabold text-[#F5F0E6]">
              Browse Verified PGs Near LPU
            </h1>
            <p className="mt-2 text-sm text-[#94A3B8] max-w-2xl">
              Click any PG card to inspect its real photo gallery, safety score breakdown, and amenities, or book a zero-brokerage free visit.
            </p>
          </div>

          <BrowsePgsTab />
        </div>
      </section>
    </div>
  );
};
