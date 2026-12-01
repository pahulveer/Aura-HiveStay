import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  MapPin,
  Home as HomeIcon,
  CheckCircle2,
  Bell,
  Clock,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  MessageCircle,
  Send,
  Star,
  SlidersHorizontal,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { ConstellationBg } from '../components/ConstellationBg';
import { BrandLogo } from '../components/BrandLogo';
import { useAuraHive } from '../context/AuraHiveContext';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { addToast } = useAuraHive();

  // Interactive "Compare Your Life" Calculator state
  const [cheapRent, setCheapRent] = useState(6000);
  const [cheapCommuteMins, setCheapCommuteMins] = useState(45);
  const [auraRent, setAuraRent] = useState(8000);
  const auraCommuteMins = 10;
  const [campusDays, setCampusDays] = useState(26);

  // Derived calculator metrics
  const cheapTravelCost = Math.round((cheapCommuteMins / 45) * 3500);
  const auraTravelCost = Math.round((auraCommuteMins / 10) * 600);
  const cheapTotalMonthly = cheapRent + cheapTravelCost;
  const auraTotalMonthly = auraRent + auraTravelCost;
  const cheapHoursLost = Math.round(((cheapCommuteMins * 2) / 60) * campusDays);
  const auraHoursLost = Math.round(((auraCommuteMins * 2) / 60) * campusDays);
  const hoursSaved = Math.max(0, cheapHoursLost - auraHoursLost);
  const netCostDiff = auraTotalMonthly - cheapTotalMonthly;

  // Newsletter state
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const handleHeroNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    addToast(
      'Checklist & Alerts Sent!',
      `Check ${newsletterEmail} for your free LPU PG Verification Guide.`,
      'success'
    );
    setNewsletterEmail('');
  };

  return (
    <div className="relative">
      <SeoHead
        title="Aura Hive Stay — Verified Student PG Near LPU Jalandhar"
        description="Smart, safe & transparent student PG near LPU Jalandhar. Verified rooms, zero brokerage, digital rent & notice management."
        focusKeyword="student PG near LPU Jalandhar"
      />

      {/* 1. ATTENTION: HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-16 sm:pt-16 sm:pb-24">
        <ConstellationBg />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center overflow-hidden rounded-full border border-[#E2B45C]/45 bg-[#131C31]/90 text-[11px] font-bold tracking-[0.14em] uppercase">
                <span className="bg-[#E2B45C] px-3.5 py-1.5 text-[#0B1120]">
                  LPU JALANDHAR
                </span>
                <span className="px-3.5 py-1.5 text-[#F5F0E6]">
                  • VERIFIED STAYS
                </span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight leading-[1.08] text-[#F5F0E6]">
                Other apps show you rooms.{' '}
                <span className="block text-[#E2B45C] mt-1">
                  We show you your life there.
                </span>
              </h1>

              <p className="max-w-xl text-base sm:text-lg text-[#94A3B8] leading-relaxed">
                Smart, safe &amp; transparent student housing near LPU—verified before you move in, with zero brokerage and digital rent &amp; notice management.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  onClick={() => navigate('/stays')}
                  className="inline-flex items-center gap-2 rounded-full bg-[#E2B45C] px-7 py-3.5 text-sm font-bold text-[#0B1120] shadow-[0_0_25px_rgba(226,180,92,0.3)] hover:bg-[#D4A143] transition-all cursor-pointer"
                >
                  Find a PG
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  onClick={() => navigate('/contact?role=host')}
                  className="inline-flex items-center gap-2 rounded-full border border-[#E2B45C]/50 bg-[#131C31]/70 px-7 py-3.5 text-sm font-bold text-[#F5F0E6] hover:border-[#E2B45C] hover:bg-[#E2B45C]/10 transition-all cursor-pointer"
                >
                  List Your PG
                </button>
              </div>
            </div>

            {/* Right Interactive Glassmorphism Preview Card */}
            <div className="lg:col-span-6 relative">
              <div className="relative mx-auto max-w-lg">
                {/* Main Verified PG Card */}
                <div className="glass-card rounded-2xl p-5 sm:p-6 relative overflow-hidden">
                  {/* Top Pill */}
                  <div className="flex items-center justify-between gap-2 mb-5">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#34D399]/15 border border-[#34D399]/35 px-3 py-1 text-xs font-semibold text-[#34D399]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Verified PG Room
                    </span>
                    <span className="text-xs text-[#94A3B8] font-medium">
                      Zero Brokerage
                    </span>
                  </div>

                  {/* Property Header */}
                  <div className="flex items-center gap-4 rounded-xl bg-[#0B1120]/65 border border-[#E2B45C]/15 p-4 mb-5">
                    <BrandLogo size="lg" showWordmark={false} />
                    <div>
                      <h2 className="text-lg font-bold text-[#F5F0E6]">
                        Aura Hive Stay
                      </h2>
                      <p className="text-xs text-[#94A3B8]">
                        Emerald Hive Residency • Law Gate
                      </p>
                    </div>
                  </div>

                  {/* Safety Score + Commute */}
                  <div className="flex flex-wrap items-end justify-between gap-4 pb-2">
                    <div>
                      <p className="text-xs text-[#94A3B8] uppercase tracking-wider font-medium">
                        Safety Score
                      </p>
                      <p className="text-3xl sm:text-4xl font-extrabold text-[#34D399] tabular-nums mt-0.5">
                        9.2<span className="text-lg text-[#94A3B8] font-semibold">/10</span>
                      </p>
                    </div>

                    <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E2B45C]/40 bg-[#0B1120]/80 px-3.5 py-1.5 text-xs font-semibold text-[#F5F0E6]">
                      <MapPin className="h-3.5 w-3.5 text-[#E2B45C]" />
                      10 min to LPU
                    </div>
                  </div>
                </div>

                {/* Floating Mini Widget: Transparent Pricing (Public Showcase) */}
                <div className="animate-hero-float mt-4 sm:mt-0 sm:absolute sm:-bottom-8 sm:-left-6 w-full sm:w-72 glass-card rounded-2xl p-4 shadow-2xl">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-semibold text-[#94A3B8]">
                      Verified Student Stay
                    </span>
                    <span className="h-2 w-2 rounded-full bg-[#34D399]" />
                  </div>
                  <p className="text-[11px] text-[#94A3B8]">Starting Monthly Rent</p>
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-base font-bold text-[#F5F0E6] tabular-nums">
                      ₹8,000 <span className="text-[#34D399]">- Zero Brokerage</span>
                    </p>
                    <button
                      onClick={() => navigate('/stays')}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-[#34D399]/20 text-[#34D399] hover:bg-[#34D399]/30 transition-colors cursor-pointer"
                      title="Browse Verified PGs"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Floating Mini Widget: Audited Amenities */}
                <button
                  onClick={() => navigate('/stays')}
                  className="animate-hero-float-delayed mt-3 sm:mt-0 sm:absolute sm:-bottom-6 sm:right-2 glass-card rounded-xl px-4 py-3 flex items-center gap-2.5 hover:border-[#E2B45C]/50 transition-all cursor-pointer text-left max-w-xs"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E2B45C]/15 text-[#E2B45C]">
                    <Bell className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#F5F0E6] truncate">
                      4-Step Physical Audit
                    </p>
                    <p className="text-[11px] text-[#94A3B8] truncate">
                      100 Mbps Wi-Fi • 24/7 CCTV
                    </p>
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* 3 Brand Pillars Row (Matching Reference Bottom Cards) */}
          <div className="mt-16 sm:mt-20 grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              {
                icon: ShieldCheck,
                title: 'FIND SAFE.',
                desc: 'Verified stays you can trust.',
              },
              {
                icon: MapPin,
                title: 'COMMUTE SMART.',
                desc: 'Stay closer. Save time. Live better.',
              },
              {
                icon: HomeIcon,
                title: 'LIVE BETTER.',
                desc: 'Comfort. Convenience. Peace of mind.',
              },
            ].map((pillar) => (
              <div
                key={pillar.title}
                className="glass-card-subtle glass-card-hover rounded-2xl p-5 flex items-center gap-4"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#E2B45C]/45 bg-[#0B1120]/70 text-[#E2B45C]">
                  <pillar.icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold tracking-wide text-[#E2B45C] uppercase">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-[#F5F0E6]/90 mt-0.5">{pillar.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. INTEREST: INTERACTIVE "COMPARE YOUR LIFE" CALCULATOR */}
      <section className="relative py-16 sm:py-20 border-t border-[#E2B45C]/10 bg-[#0D1426]/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#E2B45C]">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Interactive Life-Cost Calculator
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#F5F0E6]">
              Don&apos;t just compare rent.{' '}
              <span className="text-[#E2B45C]">Compare your life.</span>
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#94A3B8]">
              A &ldquo;cheap&rdquo; far-off PG often costs more in auto fares, lost study hours, and safety compromises. Adjust the sliders to see the real math near LPU.
            </p>
          </div>

          {/* Sliders Control Bar */}
          <div className="glass-card rounded-2xl p-6 mb-8">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-2">
                  <span className="text-[#94A3B8]">Unverified PG Rent</span>
                  <span className="text-[#F87171] tabular-nums">₹{cheapRent.toLocaleString('en-IN')}</span>
                </div>
                <input
                  type="range"
                  min={4500}
                  max={8000}
                  step={250}
                  value={cheapRent}
                  onChange={(e) => setCheapRent(Number(e.target.value))}
                  className="gold-slider w-full"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-2">
                  <span className="text-[#94A3B8]">Far PG One-Way Commute</span>
                  <span className="text-[#F87171] tabular-nums">{cheapCommuteMins} min</span>
                </div>
                <input
                  type="range"
                  min={25}
                  max={65}
                  step={5}
                  value={cheapCommuteMins}
                  onChange={(e) => setCheapCommuteMins(Number(e.target.value))}
                  className="gold-slider w-full"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-2">
                  <span className="text-[#94A3B8]">Aura Hive Verified Rent</span>
                  <span className="text-[#34D399] tabular-nums">₹{auraRent.toLocaleString('en-IN')}</span>
                </div>
                <input
                  type="range"
                  min={6500}
                  max={11000}
                  step={250}
                  value={auraRent}
                  onChange={(e) => setAuraRent(Number(e.target.value))}
                  className="gold-slider w-full"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-2">
                  <span className="text-[#94A3B8]">Campus Days / Month</span>
                  <span className="text-[#E2B45C] tabular-nums">{campusDays} days</span>
                </div>
                <input
                  type="range"
                  min={18}
                  max={30}
                  step={1}
                  value={campusDays}
                  onChange={(e) => setCampusDays(Number(e.target.value))}
                  className="gold-slider w-full"
                />
              </div>
            </div>
          </div>

          {/* Side-by-Side Comparison Cards */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Cheap / Far Unverified PG */}
            <div className="rounded-2xl border border-[#F87171]/30 bg-[#131C31]/70 p-6 sm:p-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F87171]/15 px-3 py-1 text-xs font-bold text-[#F87171]">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Unverified Far PG
                  </span>
                  <h3 className="mt-2 text-xl font-bold text-[#F5F0E6]">
                    Looks Cheap on Paper
                  </h3>
                </div>
                <div className="text-right">
                  <p className="text-xs text-[#94A3B8]">Safety Score</p>
                  <p className="text-2xl font-extrabold text-[#F87171] tabular-nums">6.1/10</p>
                </div>
              </div>

              <div className="space-y-3.5 text-sm">
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-[#94A3B8]">Base Monthly Rent</span>
                  <span className="font-semibold text-[#F5F0E6] tabular-nums">₹{cheapRent.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-[#94A3B8]">E-Rickshaw / Bus Commute</span>
                  <span className="font-semibold text-[#F87171] tabular-nums">+ ₹{cheapTravelCost.toLocaleString('en-IN')}/mo</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-[#94A3B8]">Time Lost in Transit</span>
                  <span className="font-semibold text-[#F87171] tabular-nums">{cheapHoursLost} hrs/mo ({cheapCommuteMins} min each way)</span>
                </div>
                <div className="flex justify-between pt-2 text-base font-bold">
                  <span className="text-[#F5F0E6]">Real Monthly Cost</span>
                  <span className="text-[#F87171] tabular-nums">₹{cheapTotalMonthly.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            {/* Aura Hive Verified PG */}
            <div className="glass-card rounded-2xl p-6 sm:p-8 relative overflow-hidden">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#34D399]/15 px-3 py-1 text-xs font-bold text-[#34D399]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Aura Hive Verified PG
                  </span>
                  <h3 className="mt-2 text-xl font-bold text-[#F5F0E6]">
                    Law Gate / Near Campus
                  </h3>
                </div>
                <div className="text-right">
                  <p className="text-xs text-[#94A3B8]">Safety Score</p>
                  <p className="text-2xl font-extrabold text-[#34D399] tabular-nums">9.2/10</p>
                </div>
              </div>

              <div className="space-y-3.5 text-sm">
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-[#94A3B8]">Base Monthly Rent</span>
                  <span className="font-semibold text-[#F5F0E6] tabular-nums">₹{auraRent.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-[#94A3B8]">Walk / Short Shuttle</span>
                  <span className="font-semibold text-[#34D399] tabular-nums">+ ₹{auraTravelCost.toLocaleString('en-IN')}/mo</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-[#94A3B8]">Time in Transit</span>
                  <span className="font-semibold text-[#34D399] tabular-nums">{auraHoursLost} hrs/mo ({auraCommuteMins} min walk)</span>
                </div>
                <div className="flex justify-between pt-2 text-base font-bold">
                  <span className="text-[#F5F0E6]">Real Monthly Cost</span>
                  <span className="text-[#E2B45C] tabular-nums">₹{auraTotalMonthly.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="mt-5 rounded-xl bg-[#34D399]/10 border border-[#34D399]/30 p-3.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#34D399]">
                  <Clock className="h-4 w-4" />
                  <span>You save {hoursSaved} hours every month!</span>
                </div>
                <span className="text-xs font-bold text-[#F5F0E6] tabular-nums">
                  {netCostDiff <= 0
                    ? `Saves ₹${Math.abs(netCostDiff).toLocaleString('en-IN')}/mo overall`
                    : `Only ₹${netCostDiff.toLocaleString('en-IN')}/mo more for 9.2/10 safety`}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. DESIRE: RED-FLAG VS VERIFIED GUIDE + SOCIAL PROOF */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
            {/* 6-Point Checklist */}
            <div className="lg:col-span-6">
              <span className="text-xs font-bold uppercase tracking-widest text-[#E2B45C]">
                The 6-Point Inspection
              </span>
              <h2 className="mt-2 text-3xl font-extrabold text-[#F5F0E6]">
                Is that PG listing lying to you?
              </h2>
              <p className="mt-2 text-sm text-[#94A3B8] mb-6">
                Before you pay a token deposit, check these 3 red flags vs. what Aura Hive verifies on-site.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#34D399]">
                    3 Green Verified Checks
                  </p>
                  {[
                    'Smart sub-meter reading synced to your Student Portal',
                    '24/7 working CCTV + biometric gate verified in person',
                    'Zero brokerage & digital UPI rent receipts every month',
                  ].map((item) => (
                    <div
                      key={item}
                      className="rounded-xl border border-[#34D399]/25 bg-[#131C31]/70 p-3.5 flex items-start gap-2.5 text-xs text-[#F5F0E6]"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#34D399] mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#F87171]">
                    3 Classic PG Red Flags
                  </p>
                  {[
                    '“₹12/unit” arbitrary electricity bills with no meter photo',
                    '2-year-old edited room photos & fake “5 mins to LPU” claims',
                    'Cash-only rent with zero receipt & sudden deposit deductions',
                  ].map((item) => (
                    <div
                      key={item}
                      className="rounded-xl border border-[#F87171]/25 bg-[#131C31]/70 p-3.5 flex items-start gap-2.5 text-xs text-[#F5F0E6]"
                    >
                      <AlertTriangle className="h-4 w-4 shrink-0 text-[#F87171] mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Social Proof: Students & Parents */}
            <div className="lg:col-span-6 space-y-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#E2B45C]">
                  Students &amp; Parents
                </span>
                <h2 className="mt-2 text-3xl font-extrabold text-[#F5F0E6]">
                  Peace of mind. For you AND your parents.
                </h2>
              </div>

              <div className="space-y-4">
                {[
                  {
                    quote:
                      'I wasted 2 days calling random brokers near Law Gate. With Aura Hive, I saw the real safety score, booked a free visit, and now pay my rent via UPI in 10 seconds.',
                    name: 'Aarav Sharma',
                    role: 'B.Tech CSE, LPU (2nd Year) • Emerald Hive',
                    badge: 'Student',
                  },
                  {
                    quote:
                      'Sending our daughter from Lucknow to Jalandhar was stressful. Seeing the 9.6/10 safety audit, female warden verification, and digital rent receipts gave our family total confidence.',
                    name: 'Mrs. Sunita Verma',
                    role: 'Parent of Riya Verma (BBA, LPU)',
                    badge: 'Parent',
                  },
                ].map((t) => (
                  <div key={t.name} className="glass-card-subtle rounded-2xl p-5">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-1 text-[#E2B45C]">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-[#E2B45C]" />
                        ))}
                      </div>
                      <span className="rounded-full bg-[#E2B45C]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#E2B45C]">
                        {t.badge}
                      </span>
                    </div>
                    <p className="text-sm text-[#F5F0E6]/90 leading-relaxed">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                    <div className="mt-3 pt-3 border-t border-white/5">
                      <p className="text-xs font-bold text-[#F5F0E6]">{t.name}</p>
                      <p className="text-[11px] text-[#94A3B8]">{t.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. ACTION: IMC CONVERSION STRIP */}
      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="glass-card rounded-3xl p-8 sm:p-10 relative overflow-hidden">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E2B45C]/15 px-3 py-1 text-xs font-bold text-[#E2B45C]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Zero Brokerage • LPU Jalandhar
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#F5F0E6]">
                  Ready to move into a verified PG near LPU?
                </h2>
                <p className="text-sm text-[#94A3B8] max-w-xl">
                  Book a free guided tour, chat with our local Jalandhar student team on WhatsApp, or follow <span className="text-[#E2B45C] font-semibold">@aura.hivestay</span> for live room drops.
                </p>

                <div className="flex flex-wrap gap-3 pt-1">
                  <Link
                    to="/stays"
                    className="inline-flex items-center gap-2 rounded-full bg-[#E2B45C] px-6 py-3 text-sm font-bold text-[#0B1120] hover:bg-[#D4A143] transition-colors"
                  >
                    Book a Free Visit
                  </Link>
                  <a
                    href="https://wa.me/919876543210?text=Hi%20Aura%20Hive%20Stay%2C%20I%20want%20to%20book%20a%20free%20PG%20visit%20near%20LPU."
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#34D399]/50 bg-[#34D399]/10 px-5 py-3 text-sm font-semibold text-[#34D399] hover:bg-[#34D399]/20 transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Chat on WhatsApp
                  </a>
                  <a
                    href="https://instagram.com/aura.hivestay"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#E2B45C]/30 bg-[#131C31] px-5 py-3 text-sm font-semibold text-[#F5F0E6] hover:border-[#E2B45C] transition-colors"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-[#E2B45C]">
                      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                    </svg>
                    @aura.hivestay
                  </a>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-[#E2B45C]/25 bg-[#0B1120]/80 p-5">
                  <h3 className="text-sm font-bold text-[#F5F0E6] mb-1">
                    Get the LPU PG Safety Checklist
                  </h3>
                  <p className="text-xs text-[#94A3B8] mb-3.5">
                    Weekly verified room availability &amp; zero-brokerage alerts.
                  </p>
                  <form onSubmit={handleHeroNewsletter} className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="email"
                      required
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      placeholder="Enter your email"
                      className="flex-1 rounded-xl border border-[#E2B45C]/25 bg-[#131C31] px-4 py-2.5 text-sm text-[#F5F0E6] placeholder-[#94A3B8]/60 focus:border-[#E2B45C] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#E2B45C] px-5 py-2.5 text-sm font-bold text-[#0B1120] hover:bg-[#D4A143] transition-colors cursor-pointer"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Join
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
