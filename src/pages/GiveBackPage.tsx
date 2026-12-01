import React from 'react';
import { Link } from 'react-router-dom';
import {
  Leaf,
  Sun,
  Droplets,
  BookOpen,
  ShieldCheck,
  Building2,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { ConstellationBg } from '../components/ConstellationBg';

export const GiveBackPage: React.FC = () => {
  return (
    <div className="relative">
      <SeoHead
        title="Safe & Green Hive Initiative — Sustainable Student Housing SDG 11"
        description="Aura Hive Stay aligns with UN SDG 11 & SDG 7: 2% of every verified booking funds student study-kits & Green Hive PGs adopt solar & LED efficiency."
        focusKeyword="sustainable student housing SDG 11"
      />

      {/* Hero */}
      <section className="relative overflow-hidden py-16 sm:py-20 border-b border-[#E2B45C]/15">
        <ConstellationBg />
        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#34D399]/40 bg-[#34D399]/10 px-4 py-1 text-xs font-bold uppercase tracking-widest text-[#34D399]">
            <Leaf className="h-3.5 w-3.5" />
            Safe &amp; Green Hive Initiative
          </span>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold text-[#F5F0E6] leading-tight">
            Every verified stay builds a{' '}
            <span className="text-[#E2B45C]">safer, greener student community.</span>
          </h1>
          <p className="mt-5 text-base sm:text-lg text-[#94A3B8] max-w-3xl mx-auto leading-relaxed">
            Aligned with <strong className="text-[#F5F0E6]">UN SDG 11 (Sustainable Cities &amp; Communities)</strong> and <strong className="text-[#F5F0E6]">UN SDG 7 (Affordable &amp; Clean Energy)</strong>, our CSR model is built directly into how Aura Hive operates—not as an afterthought.
          </p>
        </div>
      </section>

      {/* SDG Badges & Impact Counters */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 mb-12">
            {/* SDG 11 Card */}
            <div className="glass-card rounded-2xl p-6 sm:p-8 flex items-start gap-5">
              <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-[#E2B45C] text-[#0B1120] font-extrabold">
                <span className="text-[10px] uppercase tracking-wider">SDG</span>
                <span className="text-2xl leading-none">11</span>
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#F5F0E6]">
                  Sustainable Cities &amp; Communities
                </h2>
                <p className="mt-2 text-sm text-[#94A3B8] leading-relaxed">
                  Reducing daily auto-rickshaw congestion around LPU gates by helping students live within walking distance in safe, audited housing.
                </p>
              </div>
            </div>

            {/* SDG 7 Card */}
            <div className="glass-card rounded-2xl p-6 sm:p-8 flex items-start gap-5">
              <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-[#34D399] text-[#0B1120] font-extrabold">
                <span className="text-[10px] uppercase tracking-wider">SDG</span>
                <span className="text-2xl leading-none">7</span>
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#F5F0E6]">
                  Affordable &amp; Clean Energy
                </h2>
                <p className="mt-2 text-sm text-[#94A3B8] leading-relaxed">
                  Incentivizing partner PGs to install solar water heaters, 100% LED corridor lighting, and transparent smart sub-meters.
                </p>
              </div>
            </div>
          </div>

          {/* Impact Counters */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { value: '2%', label: 'Of Every Booking Fee', sub: 'Funds student study-kits & emergency aid', color: 'text-[#E2B45C]' },
              { value: '140+', label: 'Study Kits Funded', sub: 'Distributed across Jalandhar & Phagwara', color: 'text-[#34D399]' },
              { value: '4 / 6', label: 'Green Hive PGs', sub: 'Equipped with solar & LED systems', color: 'text-[#34D399]' },
              { value: '30 hrs', label: 'Avg. Commute Saved', sub: 'Per student every single month', color: 'text-[#E2B45C]' },
            ].map((stat) => (
              <div key={stat.label} className="glass-card-subtle rounded-2xl p-5 text-center">
                <p className={`text-3xl sm:text-4xl font-extrabold tabular-nums ${stat.color}`}>
                  {stat.value}
                </p>
                <p className="mt-2 text-sm font-bold text-[#F5F0E6]">{stat.label}</p>
                <p className="mt-1 text-xs text-[#94A3B8]">{stat.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How Green Hive Badge Works & Business Sustainability */}
      <section className="py-16 bg-[#0D1426]/60 border-t border-[#E2B45C]/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <span className="text-xs font-bold uppercase tracking-widest text-[#34D399]">
                Green Hive Certification
              </span>
              <h2 className="text-3xl font-extrabold text-[#F5F0E6]">
                How our business model sustains the mission
              </h2>
              <p className="text-sm text-[#94A3B8] leading-relaxed">
                Students pay <strong className="text-[#F5F0E6]">zero brokerage</strong>. Instead, verified PG Hosts pay a small SaaS &amp; verification fee for our digital billing portal and occupancy tools. We allocate <strong className="text-[#E2B45C]">2% of every verified booking fee</strong> directly into the Safe &amp; Green Hive Fund.
              </p>

              <div className="space-y-3 pt-2">
                {[
                  { icon: Sun, text: 'Solar water heating reduces winter electricity bills for students by up to 25%.' },
                  { icon: Droplets, text: 'Low-flow aerators & RO wastewater recycling in Green Hive properties.' },
                  { icon: BookOpen, text: 'Emergency micro-grants for students facing sudden housing displacement.' },
                ].map((item) => (
                  <div key={item.text} className="flex items-start gap-3 text-sm text-[#F5F0E6]">
                    <item.icon className="h-5 w-5 shrink-0 text-[#34D399] mt-0.5" />
                    <span>{item.text}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="glass-card rounded-2xl p-6 sm:p-8 space-y-5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#34D399]/15 border border-[#34D399]/35 px-3.5 py-1 text-xs font-bold text-[#34D399]">
                    <Leaf className="h-3.5 w-3.5" />
                    Green Hive Badge Criteria
                  </span>
                  <Building2 className="h-5 w-5 text-[#E2B45C]" />
                </div>

                <ul className="space-y-3 text-sm text-[#F5F0E6]">
                  {[
                    '100% LED lighting in rooms & common corridors',
                    'Solar water heating or energy-star geysers',
                    'Water-saving tap aerators & clean RO filtration',
                    'Digital paperless rent receipts & notice boards',
                  ].map((crit) => (
                    <li key={crit} className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-[#34D399] shrink-0" />
                      <span>{crit}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-2 flex flex-wrap gap-3">
                  <Link
                    to="/stays"
                    className="inline-flex items-center gap-2 rounded-full bg-[#E2B45C] px-6 py-2.5 text-sm font-bold text-[#0B1120] hover:bg-[#D4A143] transition-colors"
                  >
                    Explore Green Hive PGs
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/contact?role=host"
                    className="inline-flex items-center gap-2 rounded-full border border-[#E2B45C]/40 px-5 py-2.5 text-sm font-semibold text-[#F5F0E6] hover:border-[#E2B45C] transition-colors"
                  >
                    <ShieldCheck className="h-4 w-4 text-[#34D399]" />
                    Certify Your PG
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
