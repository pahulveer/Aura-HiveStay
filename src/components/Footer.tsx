import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Send, MapPin, ShieldCheck } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useAuraHive } from '../context/AuraHiveContext';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const { addToast } = useAuraHive();

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    addToast(
      'Subscribed to Aura Hive Updates',
      `We sent the LPU Verified PG Checklist to ${email}.`,
      'success'
    );
    setEmail('');
  };

  return (
    <footer className="border-t border-[#E2B45C]/15 bg-[#080D1A]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <BrandLogo size="md" />
            <p className="text-sm text-[#94A3B8] leading-relaxed">
              Find Your Stay. Live Your Way. Verified student PGs near LPU Jalandhar with zero brokerage, digital rent receipts, and transparent living.
            </p>
            <div className="flex items-center gap-2 text-xs text-[#34D399] font-medium">
              <ShieldCheck className="h-4 w-4" />
              <span>100% Physically Audited Properties</span>
            </div>
          </div>

          {/* Quick Navigation */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#E2B45C] mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-[#94A3B8]">
              <li>
                <Link to="/" className="hover:text-[#F5F0E6] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#F5F0E6] transition-colors">
                  About Our Story
                </Link>
              </li>
              <li>
                <Link to="/stays" className="hover:text-[#F5F0E6] transition-colors">
                  Browse Verified PGs
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-[#F5F0E6] transition-colors">
                  Student &amp; Host Portal
                </Link>
              </li>
              <li>
                <Link to="/give-back" className="hover:text-[#F5F0E6] transition-colors">
                  Safe & Green Hive (CSR)
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#F5F0E6] transition-colors">
                  Contact & List Your PG
                </Link>
              </li>
            </ul>
          </div>

          {/* LPU Service Areas & IMC */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#E2B45C] mb-4">
              LPU Service Hubs
            </h3>
            <ul className="space-y-2.5 text-sm text-[#94A3B8]">
              <li className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#E2B45C]" />
                Law Gate & Maheru
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#E2B45C]" />
                Chaheru & Phagwara
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#E2B45C]" />
                Jalandhar Cantt
              </li>
            </ul>

            <div className="mt-5 flex items-center gap-3">
              <a
                href="https://instagram.com/aura.hivestay"
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E2B45C]/25 bg-[#131C31] text-[#F5F0E6] hover:border-[#E2B45C] hover:text-[#E2B45C] transition-colors"
                aria-label="Instagram @aura.hivestay"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href="https://wa.me/919876543210?text=Hi%20Aura%20Hive%20Stay%2C%20I%20am%20looking%20for%20a%20verified%20PG%20near%20LPU."
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E2B45C]/25 bg-[#131C31] text-[#34D399] hover:border-[#34D399] transition-colors"
                aria-label="Chat on WhatsApp"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E2B45C]/25 bg-[#131C31] text-[#F5F0E6] hover:border-[#E2B45C] hover:text-[#E2B45C] transition-colors"
                aria-label="LinkedIn"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                  <rect width="4" height="12" x="2" y="9" />
                  <circle cx="4" cy="4" r="2" />
                </svg>
              </a>
            </div>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#E2B45C] mb-4">
              LPU Housing Alerts
            </h3>
            <p className="text-sm text-[#94A3B8] mb-3">
              Get semester-opening PG availability & our free LPU Safety Checklist.
            </p>
            <form onSubmit={handleNewsletter} className="flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@lpu.in"
                className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#131C31] px-3.5 py-2.5 text-sm text-[#F5F0E6] placeholder-[#94A3B8]/60 focus:border-[#E2B45C] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-xl bg-[#E2B45C] px-3.5 py-2.5 text-[#0B1120] font-semibold hover:bg-[#D4A143] transition-colors cursor-pointer"
                aria-label="Subscribe to newsletter"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#E2B45C]/10 pt-6 text-xs text-[#94A3B8]">
          <p>© {new Date().getFullYear()} Aura Hive Stay (@aura.hivestay). Smart stays. Smarter you.</p>
          <p>Jalandhar • Phagwara • LPU Student Housing Network</p>
        </div>
      </div>
    </footer>
  );
};
