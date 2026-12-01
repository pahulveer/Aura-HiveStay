import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { ConstellationBg } from '../components/ConstellationBg';
import { SeoHead } from '../components/SeoHead';
import { AuthForm } from '../components/AuthForm';
import { useAuraHive } from '../context/AuraHiveContext';
import type { UserRole } from '../types';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { session, authLoading } = useAuraHive();

  const roleParam = searchParams.get('role');
  const initialRole: UserRole =
    roleParam === 'owner' || roleParam === 'host' ? 'owner' : 'student';

  useEffect(() => {
    if (!authLoading && session) {
      navigate(session.role === 'owner' ? '/portal/owner' : '/portal/tenant', {
        replace: true,
      });
    }
  }, [authLoading, session, navigate]);

  return (
    <div className="relative min-h-[calc(100vh-140px)] flex items-center justify-center py-12 px-4 sm:px-6">
      <SeoHead
        title="Sign in to Aura Hive Portal — Student & PG Owner Login"
        description="Sign in or create an account on Aura Hive Stay for verified student housing, digital rent billing, receipts, and live notices."
        focusKeyword="PG rent and billing management portal"
      />
      <ConstellationBg />

      <div className="relative w-full max-w-md">
        <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-3">
            <div className="flex justify-center">
              <BrandLogo size="lg" showWordmark={false} />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-[#F5F0E6]">
                Aura Hive Stay Portal
              </h1>
              <p className="text-xs text-[#94A3B8] mt-1">
                Verified Student Housing • LPU &amp; Phagwara
              </p>
            </div>
          </div>

          <AuthForm defaultRole={initialRole} />
        </div>
      </div>
    </div>
  );
};
