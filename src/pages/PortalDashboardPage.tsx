import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { RotateCcw, LogOut, ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { ConstellationBg } from '../components/ConstellationBg';
import { StudentPortalTab } from '../components/portal/StudentPortalTab';
import { HostPortalTab } from '../components/portal/HostPortalTab';
import { useAuraHive } from '../context/AuraHiveContext';
import type { UserRole } from '../types';

interface PortalDashboardPageProps {
  requiredRole: UserRole;
}

export const PortalDashboardPage: React.FC<PortalDashboardPageProps> = ({ requiredRole }) => {
  const navigate = useNavigate();
  const { session, logout, resetDemoData } = useAuraHive();

  useEffect(() => {
    if (!session) {
      navigate(`/login?role=${requiredRole}`, { replace: true });
      return;
    }
    if (session.role !== requiredRole) {
      navigate(session.role === 'host' ? '/portal/host' : '/portal/tenant', { replace: true });
    }
  }, [session, requiredRole, navigate]);

  if (!session || session.role !== requiredRole) {
    return null;
  }

  const isHost = requiredRole === 'host';

  return (
    <div className="relative min-h-screen">
      <SeoHead
        title={
          isHost
            ? 'PG Owner / Warden Dashboard — Aura Hive Stay'
            : 'Student / Tenant Dashboard — Aura Hive Stay'
        }
        description="Role-based Aura Hive Stay portal for digital rent billing, UPI payments, digital receipts, live notices, and maintenance tracking."
        focusKeyword="PG rent and billing management portal"
      />

      <section className="relative overflow-hidden py-10 sm:py-12">
        <ConstellationBg />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Top Dashboard Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#E2B45C]">
                <ShieldCheck className="h-3.5 w-3.5" />
                {isHost ? 'PG Owner / Warden Portal' : 'Student / Tenant Portal'}
              </span>
              <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#F5F0E6]">
                {isHost ? 'Emerald Hive Management Console' : 'My Stay & Rent Dashboard'}
              </h1>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                onClick={resetDemoData}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#131C31]/80 px-4 py-2 text-xs font-semibold text-[#94A3B8] hover:text-[#F5F0E6] hover:border-[#E2B45C]/40 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Demo Data
              </button>
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#F87171]/35 bg-[#F87171]/10 px-4 py-2 text-xs font-bold text-[#F87171] hover:bg-[#F87171]/20 transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </div>
          </div>

          {isHost ? <HostPortalTab /> : <StudentPortalTab />}
        </div>
      </section>
    </div>
  );
};
