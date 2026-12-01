import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
  Phone,
  AlertCircle,
  GraduationCap,
  Building2,
  ShieldCheck,
  UserPlus,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { useAuraHive } from '../context/AuraHiveContext';
import type { UserRole } from '../types';

interface AuthFormProps {
  defaultRole?: UserRole;
  onSuccess?: (role: UserRole) => void;
}

export const AuthForm: React.FC<AuthFormProps> = ({ defaultRole = 'student', onSuccess }) => {
  const navigate = useNavigate();
  const { signIn, signUp } = useAuraHive();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [selectedRole, setSelectedRole] = useState<UserRole>(defaultRole);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  useEffect(() => {
    setSelectedRole(defaultRole);
    setError(null);
    setInfoMessage(null);
  }, [defaultRole]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);
    setSubmitting(true);

    try {
      if (mode === 'signin') {
        const res = await signIn(email, password);
        if (!res.ok) {
          setError(res.error || 'Invalid email or password.');
          return;
        }
        const target = res.role === 'owner' ? '/portal/owner' : '/portal/tenant';
        if (onSuccess && res.role) {
          onSuccess(res.role);
        }
        navigate(target, { replace: true });
      } else {
        if (!fullName.trim()) {
          setError('Please enter your full name.');
          return;
        }
        if (password.length < 6) {
          setError('Password must be at least 6 characters.');
          return;
        }
        const res = await signUp({
          fullName,
          email,
          phone,
          password,
          role: selectedRole,
        });
        if (!res.ok) {
          setError(res.error || 'Could not create account.');
          return;
        }
        if (res.needsEmailConfirmation) {
          setInfoMessage(
            'Account created! Please check your email to confirm your address, then sign in.'
          );
          setMode('signin');
          return;
        }
        const target = res.role === 'owner' ? '/portal/owner' : '/portal/tenant';
        if (onSuccess && res.role) {
          onSuccess(res.role);
        }
        navigate(target, { replace: true });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Sign In / Create Account Switcher */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#0B1120] p-1.5 border border-[#E2B45C]/20">
        <button
          type="button"
          onClick={() => {
            setMode('signin');
            setError(null);
            setInfoMessage(null);
          }}
          className={`rounded-lg py-2 text-xs font-bold transition-all cursor-pointer ${
            mode === 'signin'
              ? 'bg-[#E2B45C] text-[#0B1120] shadow'
              : 'text-[#94A3B8] hover:text-[#F5F0E6]'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('signup');
            setError(null);
            setInfoMessage(null);
          }}
          className={`rounded-lg py-2 text-xs font-bold transition-all cursor-pointer ${
            mode === 'signup'
              ? 'bg-[#E2B45C] text-[#0B1120] shadow'
              : 'text-[#94A3B8] hover:text-[#F5F0E6]'
          }`}
        >
          Create Account
        </button>
      </div>

      {/* Role Selector (visible on Sign Up) */}
      {mode === 'signup' && (
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[#94A3B8]">Account Role</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setSelectedRole('student')}
              className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 px-3 text-xs font-bold transition-all cursor-pointer ${
                selectedRole === 'student'
                  ? 'border-[#E2B45C] bg-[#E2B45C]/15 text-[#E2B45C]'
                  : 'border-white/10 bg-[#0B1120]/70 text-[#94A3B8] hover:text-[#F5F0E6]'
              }`}
            >
              <GraduationCap className="h-4 w-4 shrink-0" />
              I&apos;m a Student / Tenant
            </button>
            <button
              type="button"
              onClick={() => setSelectedRole('owner')}
              className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 px-3 text-xs font-bold transition-all cursor-pointer ${
                selectedRole === 'owner'
                  ? 'border-[#34D399] bg-[#34D399]/15 text-[#34D399]'
                  : 'border-white/10 bg-[#0B1120]/70 text-[#94A3B8] hover:text-[#F5F0E6]'
              }`}
            >
              <Building2 className="h-4 w-4 shrink-0" />
              I&apos;m a PG Owner / Warden
            </button>
          </div>
        </div>
      )}

      {/* Alerts */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[#F87171]/45 bg-[#F87171]/10 p-3.5 flex items-start gap-2.5 text-xs text-[#F87171]"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {infoMessage && (
        <div
          role="status"
          className="rounded-xl border border-[#34D399]/45 bg-[#34D399]/10 p-3.5 flex items-start gap-2.5 text-xs text-[#34D399]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{infoMessage}</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {mode === 'signup' && (
          <>
            <div>
              <label className="block text-xs font-semibold text-[#94A3B8] mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Aarav Sharma"
                  className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120]/85 pl-10 pr-4 py-2.5 text-sm text-[#F5F0E6] placeholder-[#94A3B8]/50 focus:border-[#E2B45C] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#94A3B8] mb-1.5">
                Phone Number (WhatsApp)
              </label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120]/85 pl-10 pr-4 py-2.5 text-sm text-[#F5F0E6] placeholder-[#94A3B8]/50 focus:border-[#E2B45C] focus:outline-none"
                />
              </div>
            </div>
          </>
        )}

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
              placeholder="you@example.com"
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
              placeholder={mode === 'signup' ? 'Min 6 characters' : 'Enter your password'}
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
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#E2B45C] px-6 py-3 text-sm font-bold text-[#0B1120] shadow-[0_0_24px_rgba(226,180,92,0.3)] hover:bg-[#D4A143] disabled:opacity-60 transition-all cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {mode === 'signin' ? 'Signing In...' : 'Creating Account...'}
            </>
          ) : mode === 'signin' ? (
            <>
              <ShieldCheck className="h-4 w-4" />
              Sign In
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4" />
              Create Account
            </>
          )}
        </button>
      </form>
    </div>
  );
};
