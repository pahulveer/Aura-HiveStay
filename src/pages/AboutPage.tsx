import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Search,
  Receipt,
  ClipboardCheck,
  Camera,
  Lock,
  Sparkles,
  ArrowRight,
  Users,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { ConstellationBg } from '../components/ConstellationBg';

export const AboutPage: React.FC = () => {
  return (
    <div className="relative">
      <SeoHead
        title="About Aura Hive Stay — Verified Student Housing Jalandhar"
        description="Built after surveying 500+ LPU students tired of brokers, hidden electricity charges, and paper receipts. Learn how Aura Hive audits every PG."
        focusKeyword="verified student housing Jalandhar"
      />

      {/* Origin Story Header */}
      <section className="relative overflow-hidden py-16 sm:py-20 border-b border-[#E2B45C]/15">
        <ConstellationBg />
        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2B45C]/35 bg-[#131C31] px-4 py-1 text-xs font-bold uppercase tracking-widest text-[#E2B45C]">
            <Sparkles className="h-3.5 w-3.5" />
            Our Brand Story
          </span>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold text-[#F5F0E6] leading-tight">
            Built for the 500+ LPU students tired of{' '}
            <span className="text-[#E2B45C]">50 calls &amp; 12 wasted visits.</span>
          </h1>
          <p className="mt-5 text-base sm:text-lg text-[#94A3B8] max-w-3xl mx-auto leading-relaxed">
            Aura Hive Stay started in Jalandhar after surveying over 500 students around Lovely Professional University. Every semester, freshers and parents faced the same chaos: fake photos, unverified safety claims, arbitrary electricity markups, and paper rent receipts that vanished when deposits were due.
          </p>
        </div>
      </section>

      {/* Mission & Vision: 3 Industry Shifts */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-[#E2B45C]">
              Mission &amp; Vision
            </span>
            <h2 className="mt-2 text-3xl font-extrabold text-[#F5F0E6]">
              Three shifts changing student housing near LPU
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                icon: Search,
                title: '1. Smart Discovery',
                desc: 'Filter by exact commute time to LPU gates, verified AC/Non-AC availability, and real total monthly cost—zero brokerage.',
              },
              {
                icon: ShieldCheck,
                title: '2. Verified Safety',
                desc: 'Every property receives an objective Safety Score (out of 10) based on CCTV uptime, biometric entry, warden presence, and fire exits.',
              },
              {
                icon: Receipt,
                title: '3. Transparent Billing',
                desc: 'Itemized monthly rent + sub-meter electricity units synced between Host and Student portals with instant UPI & digital receipts.',
              },
            ].map((shift) => (
              <div key={shift.title} className="glass-card rounded-2xl p-6 space-y-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E2B45C]/15 text-[#E2B45C]">
                  <shift.icon className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-bold text-[#F5F0E6]">{shift.title}</h3>
                <p className="text-sm text-[#94A3B8] leading-relaxed">{shift.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4-Step Verification Process */}
      <section className="py-16 bg-[#0D1426]/60 border-y border-[#E2B45C]/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#34D399]">
                4-Step Physical Audit
              </span>
              <h2 className="mt-2 text-3xl font-extrabold text-[#F5F0E6]">
                Aura Hive checks it before you move in.
              </h2>
            </div>
            <Link
              to="/stays"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#E2B45C] hover:underline"
            >
              Browse Verified PGs <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: '01',
                icon: Camera,
                title: 'On-Site Photo & Video Audit',
                desc: 'Zero stock photos. Our Jalandhar field team captures unedited room, washroom, and corridor visuals.',
              },
              {
                step: '02',
                icon: Lock,
                title: 'Safety & Security Check',
                desc: 'We test CCTV recording retention, main-gate locks, biometric access, and emergency lighting.',
              },
              {
                step: '03',
                icon: ClipboardCheck,
                title: 'Utility & Wi-Fi Speed Test',
                desc: 'Live speed-test on every floor plus sub-meter calibration check so you never overpay for electricity.',
              },
              {
                step: '04',
                icon: ShieldCheck,
                title: 'Digital Lease & Portal Setup',
                desc: 'The PG Host is onboarded onto Aura Hive Portal for transparent billing and live notice boards.',
              },
            ].map((item) => (
              <div key={item.step} className="glass-card-subtle rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold tracking-widest text-[#E2B45C]">
                    STEP {item.step}
                  </span>
                  <item.icon className="h-4 w-4 text-[#34D399]" />
                </div>
                <h3 className="text-base font-bold text-[#F5F0E6]">{item.title}</h3>
                <p className="text-xs text-[#94A3B8] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Founding Team */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#E2B45C]">
              <Users className="h-3.5 w-3.5" />
              Founding Team
            </span>
            <h2 className="mt-2 text-3xl font-extrabold text-[#F5F0E6]">
              Students &amp; builders behind Aura Hive
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                initials: 'PS',
                name: 'Pahul Singh',
                role: 'Co-Founder & Product Lead',
                bio: 'Leads product architecture, dual-sided portal UX, and LPU student community operations.',
              },
              {
                initials: 'AK',
                name: 'Ananya Kapoor',
                role: 'Co-Founder & Safety Audits',
                bio: 'Designed the 4-step physical verification rubric and parent-first safety communication standards.',
              },
              {
                initials: 'RV',
                name: 'Rohan Verma',
                role: 'Host Partnerships & Growth',
                bio: 'Works directly with PG owners across Law Gate, Chaheru, and Phagwara to standardize digital billing.',
              },
            ].map((member) => (
              <div key={member.name} className="glass-card-subtle rounded-2xl p-6 text-center space-y-3">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#E2B45C]/50 bg-[#0B1120] text-lg font-extrabold text-[#E2B45C]">
                  {member.initials}
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#F5F0E6]">{member.name}</h3>
                  <p className="text-xs font-semibold text-[#E2B45C] mt-0.5">{member.role}</p>
                </div>
                <p className="text-xs text-[#94A3B8] leading-relaxed">{member.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
