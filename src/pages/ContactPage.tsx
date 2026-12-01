import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  MessageCircle,
  Mail,
  MapPin,
  ChevronDown,
  Send,
  GraduationCap,
  Building2,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { ConstellationBg } from '../components/ConstellationBg';
import { useAuraHive } from '../context/AuraHiveContext';

const FAQS = [
  {
    q: 'Do students have to pay any brokerage to Aura Hive Stay?',
    a: 'Never. Aura Hive Stay is 100% zero-brokerage for students and parents. You pay your rent directly to your verified PG Host via the Student Portal.',
  },
  {
    q: 'How are security deposits and electricity charges handled?',
    a: 'All security deposit terms are documented digitally before move-in. Electricity is billed transparently using sub-meter unit readings visible inside both the Student and Host portals.',
  },
  {
    q: 'How can a PG owner near LPU get verified and listed?',
    a: 'Submit the PG Host enquiry form on this page. Our Jalandhar audit team schedules a 4-step physical inspection within 48 hours and sets up your Host Portal.',
  },
];

export const ContactPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'host' ? 'host' : 'student';
  const [role, setRole] = useState<'student' | 'host'>(initialRole);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const { addToast } = useAuraHive();

  useEffect(() => {
    if (searchParams.get('role') === 'host') setRole('host');
  }, [searchParams]);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    budgetOrRooms: '',
    dateOrLocation: '',
    message: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addToast(
      role === 'student' ? 'Student Enquiry Received!' : 'Host Onboarding Request Sent!',
      `Thank you ${form.name}. Our LPU Jalandhar team will contact ${form.phone} within 2 hours.`,
      'success'
    );
    setForm({
      name: '',
      phone: '',
      email: '',
      budgetOrRooms: '',
      dateOrLocation: '',
      message: '',
    });
  };

  return (
    <div className="relative">
      <SeoHead
        title="Contact & List PG Property Near LPU — Aura Hive Stay"
        description="Contact Aura Hive Stay for zero-brokerage student PGs near LPU or list your PG property for verification and digital rent management."
        focusKeyword="list PG property near LPU"
      />

      <section className="relative overflow-hidden py-14 sm:py-20">
        <ConstellationBg />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-[#E2B45C]">
              IMC Lead Capture Hub
            </span>
            <h1 className="mt-2 text-3xl sm:text-5xl font-extrabold text-[#F5F0E6]">
              Talk to our Jalandhar team
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#94A3B8]">
              Whether you&apos;re an LPU student/parent looking for a safe PG or a property owner ready to digitize your PG, we&apos;re here.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Dynamic Role-Toggle Form */}
            <div className="lg:col-span-7 glass-card rounded-2xl p-6 sm:p-8">
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#0B1120] p-1.5 border border-[#E2B45C]/20 mb-6">
                <button
                  type="button"
                  onClick={() => setRole('student')}
                  className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    role === 'student'
                      ? 'bg-[#E2B45C] text-[#0B1120]'
                      : 'text-[#94A3B8] hover:text-[#F5F0E6]'
                  }`}
                >
                  <GraduationCap className="h-4 w-4" />
                  I&apos;m a Student / Parent
                </button>
                <button
                  type="button"
                  onClick={() => setRole('host')}
                  className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    role === 'host'
                      ? 'bg-[#E2B45C] text-[#0B1120]'
                      : 'text-[#94A3B8] hover:text-[#F5F0E6]'
                  }`}
                >
                  <Building2 className="h-4 w-4" />
                  I&apos;m a PG Host
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#94A3B8] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder={role === 'student' ? 'Aarav Sharma' : 'Rajeshwar Singh'}
                      className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120]/80 px-4 py-2.5 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#94A3B8] mb-1.5">
                      WhatsApp / Phone *
                    </label>
                    <input
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120]/80 px-4 py-2.5 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#94A3B8] mb-1.5">
                      {role === 'student' ? 'Monthly Budget (₹) *' : 'Total Rooms in PG *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={form.budgetOrRooms}
                      onChange={(e) => setForm({ ...form, budgetOrRooms: e.target.value })}
                      placeholder={role === 'student' ? '₹7,000 - ₹9,000' : 'e.g., 24 rooms'}
                      className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120]/80 px-4 py-2.5 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#94A3B8] mb-1.5">
                      {role === 'student' ? 'Preferred Move-In Date *' : 'PG Location Near LPU *'}
                    </label>
                    <input
                      type={role === 'student' ? 'date' : 'text'}
                      required
                      value={form.dateOrLocation}
                      onChange={(e) => setForm({ ...form, dateOrLocation: e.target.value })}
                      placeholder={role === 'host' ? 'Law Gate / Chaheru / Phagwara' : ''}
                      className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120]/80 px-4 py-2.5 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] mb-1.5">
                    Additional Details
                  </label>
                  <textarea
                    rows={3}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder={
                      role === 'student'
                        ? 'Preferred room type (AC/Non-AC), Boys/Girls PG, or questions for our team...'
                        : 'Tell us about your PG amenities, current occupancy, and preferred audit date...'
                    }
                    className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120]/80 px-4 py-2.5 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#E2B45C] px-6 py-3.5 text-sm font-bold text-[#0B1120] hover:bg-[#D4A143] transition-colors cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  {role === 'student' ? 'Request Free PG Shortlist' : 'Request 4-Step PG Audit'}
                </button>
              </form>
            </div>

            {/* Direct Channels & Service Area */}
            <div className="lg:col-span-5 space-y-6">
              <div className="glass-card-subtle rounded-2xl p-6 space-y-4">
                <h2 className="text-lg font-bold text-[#F5F0E6]">Direct Support Channels</h2>
                <a
                  href="https://wa.me/919876543210?text=Hi%20Aura%20Hive%20Stay%2C%20I%20need%20help%20finding%20a%20PG%20near%20LPU."
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-xl border border-[#34D399]/35 bg-[#34D399]/10 p-4 hover:bg-[#34D399]/15 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <MessageCircle className="h-5 w-5 text-[#34D399]" />
                    <div>
                      <p className="text-sm font-bold text-[#F5F0E6]">WhatsApp Instant Support</p>
                      <p className="text-xs text-[#94A3B8]">+91 98765 43210 • Replies in 5 mins</p>
                    </div>
                  </div>
                </a>

                <a
                  href="https://instagram.com/aura.hivestay"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-xl border border-[#E2B45C]/25 bg-[#0B1120]/70 p-4 hover:border-[#E2B45C]/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 text-[#E2B45C]">
                      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                    </svg>
                    <div>
                      <p className="text-sm font-bold text-[#F5F0E6]">Instagram (@aura.hivestay)</p>
                      <p className="text-xs text-[#94A3B8]">Room tours &amp; student stories</p>
                    </div>
                  </div>
                </a>

                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#0B1120]/50 p-4">
                  <Mail className="h-5 w-5 text-[#E2B45C]" />
                  <div>
                    <p className="text-sm font-bold text-[#F5F0E6]">hello@aurahivestay.in</p>
                    <p className="text-xs text-[#94A3B8]">Student &amp; Host Partnerships</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#0B1120]/50 p-4">
                  <MapPin className="h-5 w-5 text-[#E2B45C] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-[#F5F0E6]">LPU Jalandhar Service Area</p>
                    <p className="text-xs text-[#94A3B8] mt-0.5">
                      Law Gate, Maheru, Chaheru, Phagwara GT Road, and Jalandhar Cantt.
                    </p>
                  </div>
                </div>
              </div>

              {/* FAQ Accordion */}
              <div className="glass-card-subtle rounded-2xl p-6">
                <h2 className="text-lg font-bold text-[#F5F0E6] mb-4">Quick FAQs</h2>
                <div className="space-y-2.5">
                  {FAQS.map((faq, idx) => {
                    const isOpen = openFaq === idx;
                    return (
                      <div
                        key={faq.q}
                        className="rounded-xl border border-[#E2B45C]/15 bg-[#0B1120]/60 overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() => setOpenFaq(isOpen ? null : idx)}
                          className="w-full flex items-center justify-between gap-3 p-3.5 text-left text-xs sm:text-sm font-semibold text-[#F5F0E6] cursor-pointer"
                        >
                          <span>{faq.q}</span>
                          <ChevronDown
                            className={`h-4 w-4 shrink-0 text-[#E2B45C] transition-transform ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <div className="px-3.5 pb-3.5 text-xs text-[#94A3B8] leading-relaxed">
                            {faq.a}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
