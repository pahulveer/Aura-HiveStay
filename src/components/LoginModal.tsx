import React from 'react';
import { X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { AuthForm } from './AuthForm';
import { useAuraHive } from '../context/AuraHiveContext';

export const LoginModal: React.FC = () => {
  const { loginModalOpen, loginModalDefaultRole, closeLoginModal } = useAuraHive();

  if (!loginModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Sign in or Create Account for Aura Hive Portal"
    >
      <div className="glass-card w-full max-w-md rounded-3xl p-6 sm:p-8 space-y-5 relative my-auto">
        <button
          onClick={closeLoginModal}
          className="absolute right-4 top-4 rounded-full p-1.5 text-[#94A3B8] hover:bg-white/10 hover:text-[#F5F0E6] transition-colors cursor-pointer"
          aria-label="Close login modal"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="text-center space-y-2.5">
          <div className="flex justify-center">
            <BrandLogo size="lg" showWordmark={false} />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-[#F5F0E6]">
              Aura Hive Stay Portal
            </h2>
            <p className="text-xs text-[#94A3B8] mt-1">
              Sign in or create your Student / PG Owner account
            </p>
          </div>
        </div>

        <AuthForm defaultRole={loginModalDefaultRole} />
      </div>
    </div>
  );
};
