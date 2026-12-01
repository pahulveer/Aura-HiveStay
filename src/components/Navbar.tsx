import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, ShieldCheck, LayoutDashboard, LogOut } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useAuraHive } from '../context/AuraHiveContext';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Browse Stays', to: '/stays' },
  { label: 'Give-Back', to: '/give-back' },
  { label: 'Contact', to: '/contact' },
];

export const Navbar: React.FC = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();
  const { session, openLoginModal, logout } = useAuraHive();

  const dashboardPath = session?.role === 'owner' ? '/portal/owner' : '/portal/tenant';

  const handlePortalLogin = () => {
    setDrawerOpen(false);
    openLoginModal('student');
  };

  const handleLogout = async () => {
    setDrawerOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2B45C]/15 bg-[#0B1120]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="focus:outline-none" onClick={() => setDrawerOpen(false)}>
          <BrandLogo size="md" />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-[#E2B45C]'
                    : 'text-[#F5F0E6]/85 hover:text-[#E2B45C]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop Auth Area */}
        <div className="hidden md:flex items-center gap-3">
          {session ? (
            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-2 rounded-full border border-[#E2B45C]/25 bg-[#131C31] px-3.5 py-1.5">
                <span className="text-xs font-bold text-[#F5F0E6]">{session.name}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                    session.role === 'owner'
                      ? 'bg-[#34D399]/15 text-[#34D399]'
                      : 'bg-[#E2B45C]/15 text-[#E2B45C]'
                  }`}
                >
                  {session.role === 'owner' ? 'PG Owner' : 'Student'}
                </span>
              </div>

              <Link
                to={dashboardPath}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#E2B45C] px-4 py-2 text-xs font-bold text-[#0B1120] hover:bg-[#D4A143] transition-colors"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                My Dashboard
              </Link>

              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#131C31] px-3.5 py-2 text-xs font-semibold text-[#94A3B8] hover:border-[#F87171]/50 hover:text-[#F87171] transition-colors cursor-pointer"
                title="Logout"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </div>
          ) : (
            <button
              onClick={handlePortalLogin}
              className="inline-flex items-center gap-2 rounded-full bg-[#E2B45C] px-5 py-2.5 text-sm font-bold text-[#0B1120] shadow-[0_0_20px_rgba(226,180,92,0.28)] transition-all hover:bg-[#D4A143] hover:shadow-[0_0_25px_rgba(226,180,92,0.45)] cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4" />
              Portal Login
            </button>
          )}
        </div>

        {/* Mobile Menu Trigger */}
        <button
          onClick={() => setDrawerOpen((prev) => !prev)}
          className="md:hidden inline-flex items-center justify-center rounded-lg border border-[#E2B45C]/25 bg-[#131C31] p-2 text-[#F5F0E6] hover:border-[#E2B45C]/50 transition-colors"
          aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={drawerOpen}
        >
          {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Collapsible Mobile Drawer */}
      {drawerOpen && (
        <div className="md:hidden border-t border-[#E2B45C]/15 bg-[#0B1120]/98 backdrop-blur-xl px-4 py-5 space-y-2">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) =>
                `block rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#E2B45C]/15 text-[#E2B45C] border border-[#E2B45C]/30'
                    : 'text-[#F5F0E6]/90 hover:bg-[#131C31]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-2 space-y-2">
            {session ? (
              <>
                <div className="flex items-center justify-between rounded-xl border border-[#E2B45C]/20 bg-[#131C31] px-4 py-2.5">
                  <span className="text-xs font-bold text-[#F5F0E6]">{session.name}</span>
                  <span className="rounded-full bg-[#E2B45C]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#E2B45C] uppercase">
                    {session.role === 'owner' ? 'PG Owner' : 'Student'}
                  </span>
                </div>
                <Link
                  to={dashboardPath}
                  onClick={() => setDrawerOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#E2B45C] px-5 py-3 text-sm font-bold text-[#0B1120] hover:bg-[#D4A143] transition-colors"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  My Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-[#F87171]/40 bg-[#F87171]/10 px-5 py-2.5 text-sm font-bold text-[#F87171]"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </>
            ) : (
              <button
                onClick={handlePortalLogin}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#E2B45C] px-5 py-3 text-sm font-bold text-[#0B1120] hover:bg-[#D4A143] transition-colors"
              >
                <ShieldCheck className="h-4 w-4" />
                Portal Login
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
