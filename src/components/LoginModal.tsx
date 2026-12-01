import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  Eye,
  EyeOff,
  Lock,
  Mail,
  AlertCircle,
  ChevronDown,
  GraduationCap,
  Building2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useAuraHive } from '../context/AuraHiveContext';
import type { UserRole } from '../types';

export const LoginModal: React.FC = () => {
  const navigate = useNavigate();
  const { loginModalOpen, loginModalDefaultRole, closeLoginModal, login } = useAuraHive();

  const [selectedRole, setSelectedRole] = useState<UserRole>(loginModalDefaultRole);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [helperOpen, setHelperOpen] = useState(true);

  useEffect(() => {
    setSelectedRole(loginModalDefaultRole);
    setError(null);
  }, [loginModalDefaultRole, loginModalOpen]);

  if (!loginModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const result = login(email, password);
    if (!result.ok) {
      setError(result.error || 'Invalid credentials.');
      return;
    }
    setEmail('');
    setPassword('');
    navigate(result.role === 'host' ? '/portal/host' : '/portal/tenant');
  };

  const autofillTenant = () => {
    setSelectedRole('tenant');
    setEmail('Tenant123@gmail.com');
    setPassword('guest123');
    setError(null);
  };

  const autofillWarden = () => {
    setSelectedRole('host');
    setEmail('Warden123@gmail.com');
    setPassword('admin123');
    setError(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Sign in to Aura Hive Portal"
    >
      <div className="glass-card w-full max-w-md rounded-3xl p-6 sm:p-8 space-y-5 relative my-auto">
        <button
          onClick={closeLoginModal}
          className="absolute right-4 top-4 rounded-full p-1.5 text-[#94A3B8] hover:bg-white/10 hover:text-[#F5F0E6] transition-colors cursor-pointer"
          aria-label="Close login modal"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Logo & Heading */}
        <div className="text-center space-y-2.5">
          <div className="flex justify-center">
            <BrandLogo size="lg" showWordmark={false} />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-[#F5F0E6]">
              Sign in to Aura Hive Portal
            </h2>
            <p className="text-xs text-[#94A3B8] mt-1">
              Access your Student Rent Ledger or PG Owner Console
            </p>
          </div>
        </div>

        {/* Role Indicator Tabs */}
        <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#0B1120] p-1.5 border border-[#E2B45C]/20">
          <button
            type="button"
            onClick={() => {
              setSelectedRole('tenant');
              setError(null);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs font-bold transition-all cursor-pointer ${
              selectedRole === 'tenant'
                ? 'bg-[#E2B45C] text-[#0B1120] shadow'
                : 'text-[#94A3B8] hover:text-[#F5F0E6]'
            }`}
          >
            <GraduationCap className="h-4 w-4" />
            Student / Tenant
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedRole('host');
              setError(null);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs font-bold transition-all cursor-pointer ${
              selectedRole === 'host'
                ? 'bg-[#E2B45C] text-[#0B1120] shadow'
                : 'text-[#94A3B8] hover:text-[#F5F0E6]'
            }`}
          >
            <Building2 className="h-4 w-4" />
            PG Owner / Warden
          </button>
        </div>

        {/* Inline Error Alert */}
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-[#F87171]/45 bg-[#F87171]/10 p-3.5 flex items-start gap-2.5 text-xs text-[#F87171]"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#94A3B8] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={
                  selectedRole === 'host' ? 'Warden123@gmail.com' : 'Tenant123@gmail.com'
                }
                className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120]/85 pl-10 pr-4 py-2.5 text-sm text-[#F5F0E6] placeholder-[#94A3B8]/50 focus:border-[#E2B45C] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#94A3B8] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120]/85 pl-10 pr-10 py-2.5 text-sm text-[#F5F0E6] placeholder-[#94A3B8]/50 focus:border-[#E2B45C] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#F5F0E6] p-1 cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#E2B45C] px-6 py-3 text-sm font-bold text-[#0B1120] shadow-[0_0_24px_rgba(226,180,92,0.3)] hover:bg-[#D4A143] transition-all cursor-pointer"
          >
            <ShieldCheck className="h-4 w-4" />
            Sign In
          </button>
        </form>

        {/* Quick Demo Helper Card */}
        <div className="rounded-2xl border border-[#E2B45C]/20 bg-[#0B1120]/70 overflow-hidden">
          <button
            type="button"
            onClick={() => setHelperOpen((prev) => !prev)}
            className="w-full flex items-center justify-between px-4 py-3 text-xs font-bold text-[#E2B45C] cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" />
              Quick Demo Credentials
            </span>
            <ChevronDown
              className={`h-4 w-4 transition-transform ${helperOpen ? 'rotate-180' : ''}`}
            />
          </button>

          {helperOpen && (
            <div className="px-4 pb-4 space-y-3 border-t border-white/5 pt-3 text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-[#F5F0E6]">Student / Tenant</p>
                  <p className="text-[#94A3B8]">
                    <code>Tenant123@gmail.com</code> / <code>guest123</code>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={autofillTenant}
                  className="shrink-0 rounded-full border border-[#E2B45C]/40 bg-[#E2B45C]/10 px-3 py-1.5 text-[11px] font-bold text-[#E2B45C] hover:bg-[#E2B45C]/20 transition-colors cursor-pointer"
                >
                  Auto-fill Tenant
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/5">
                <div>
                  <p className="font-bold text-[#F5F0E6]">PG Owner / Warden</p>
                  <p className="text-[#94A3B8]">
                    <code>Warden123@gmail.com</code> / <code>admin123</code>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={autofillWarden}
                  className="shrink-0 rounded-full border border-[#34D399]/40 bg-[#34D399]/10 px-3 py-1.5 text-[11px] font-bold text-[#34D399] hover:bg-[#34D399]/20 transition-colors cursor-pointer"
                >
                  Auto-fill Warden
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
