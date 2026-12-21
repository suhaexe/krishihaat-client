'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Leaf } from 'lucide-react';
import { toast } from 'sonner';
import { authClient } from '@/lib/auth-client';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { BANGLADESH_DISTRICTS } from '@/lib/districts';

const INPUT_CLASS =
  'mt-1.5 w-full rounded-xl border border-[#E6DFD2] bg-white px-3.5 py-2.5 text-sm text-[#1A1A1A] outline-none transition-colors placeholder:text-[#787F80] focus:border-[#1B5E63] [&:-webkit-autofill]:shadow-[inset_0_0_0_1000px_#ffffff] [&:-webkit-autofill]:[-webkit-text-fill-color:#1A1A1A]';

export default function RegisterPage() {
  const router = useRouter();
  const { refreshAuth } = useAuth();
  const { lang } = useLanguage();
  const bn = lang === 'bn';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('Dhaka');
  const [role, setRole] = useState<'user' | 'operator'>('user');
  const [farmName, setFarmName] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validatePassword = (pw: string) => {
    if (pw.length < 6) return 'Password must be at least 6 characters';
    if (!/[A-Z]/.test(pw)) return 'Password must contain at least one uppercase letter';
    if (!/[a-z]/.test(pw)) return 'Password must contain at least one lowercase letter';
    return '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const pwErr = validatePassword(password);
    if (pwErr) {
      setPasswordError(pwErr);
      return;
    }
    setPasswordError('');

    if (role === 'operator' && !farmName.trim()) {
      toast.error('Farm / Group Name is required for operators');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        email: email.trim(),
        password,
        phone: phone.trim(),
        district,
        role,
        farmName: role === 'operator' ? farmName.trim() : '',
      };

      const res = await authClient.signUp.email(
        payload as Parameters<typeof authClient.signUp.email>[0],
      );
      if (res.error) {
        toast.error(res.error.message || 'Registration failed');
        return;
      }

      const user = await refreshAuth();
      toast.success(bn ? 'অ্যাকাউন্ট তৈরি হয়েছে!' : 'Account created successfully!');
      router.push(user?.role === 'operator' ? '/dashboard/operator' : '/dashboard/user');
    } catch {
      toast.error(
        bn
          ? 'রেজিস্ট্রেশন ব্যর্থ হয়েছে। আবার চেষ্টা করুন।'
          : 'Registration failed. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="flex min-h-[78vh] w-full items-center justify-center px-5 py-12 sm:py-16"
      style={{
        background: 'linear-gradient(180deg, #FFF8EA 0%, #FCFCFA 45%, #FCFCFA 100%)',
      }}
    >
      <div className="w-full max-w-lg rounded-3xl border border-[#E3B877]/70 bg-[#FFFDF8] p-7 shadow-[0_18px_42px_-28px_rgba(150,90,30,0.45)] sm:p-9">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1B5E63] text-white shadow-sm">
            <Leaf className="h-5 w-5" />
          </span>
          <span className="text-xs font-semibold text-[#C46018]">
            {bn ? 'নতুন সদস্য' : 'Join the haat'}
          </span>
        </div>

        <h1 className="mt-4 text-2xl font-bold tracking-[-0.02em] text-[#1A1A1A]">
          {bn ? 'আপনার অ্যাকাউন্ট তৈরি করুন' : 'Create your account'}
        </h1>
        <p className="mt-1.5 text-sm text-[#525859]">
          {bn
            ? 'ক্রেতা হিসেবে যোগ দিন অথবা আপনার কৃষক সমবায় নিবন্ধন করুন।'
            : 'Join as a buyer or register your farmer cooperative.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-2 gap-2.5 rounded-2xl border border-[#E6DFD2] bg-[#F6F2E9] p-1">
            <button
              type="button"
              onClick={() => setRole('user')}
              className={`rounded-xl py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                role === 'user'
                  ? 'bg-[#1B5E63] text-white shadow-sm'
                  : 'text-[#525859] hover:text-[#124246]'
              }`}
            >
              {bn ? 'ক্রেতা (Buyer)' : 'User (Buyer)'}
            </button>
            <button
              type="button"
              onClick={() => setRole('operator')}
              className={`rounded-xl py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                role === 'operator'
                  ? 'bg-[#1B5E63] text-white shadow-sm'
                  : 'text-[#525859] hover:text-[#124246]'
              }`}
            >
              {bn ? 'কৃষক (Operator)' : 'Operator (Farmer)'}
            </button>
          </div>

          <div>
            <label className="text-xs font-semibold text-[#3D5254]">
              {bn ? 'পূর্ণ নাম' : 'Full Name'}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={bn ? 'আপনার নাম' : 'Your full name'}
              className={INPUT_CLASS}
            />
          </div>

          {role === 'operator' && (
            <div>
              <label className="text-xs font-semibold text-[#3D5254]">
                {bn ? 'খামার / সমবায়ের নাম' : 'Farm / Group Name'}
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Barind Mango Growers"
                value={farmName}
                onChange={(e) => setFarmName(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          )}

          <div>
            <label className="text-xs font-semibold text-[#3D5254]">
              {bn ? 'ইমেইল' : 'Email'}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#3D5254]">
              {bn ? 'পাসওয়ার্ড' : 'Password'}
            </label>
            <div className="relative mt-1.5">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (passwordError) setPasswordError(validatePassword(e.target.value));
                }}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#E6DFD2] bg-white py-2.5 pl-3.5 pr-10 text-sm text-[#1A1A1A] outline-none transition-colors placeholder:text-[#787F80] focus:border-[#1B5E63] [&:-webkit-autofill]:shadow-[inset_0_0_0_1000px_#ffffff] [&:-webkit-autofill]:[-webkit-text-fill-color:#1A1A1A]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#787F80] transition-colors hover:text-[#1B5E63]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {passwordError && (
              <p className="mt-1.5 text-xs font-medium text-[#B9382C]">{passwordError}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-[#3D5254]">
                {bn ? 'ফোন নম্বর' : 'Phone'}
              </label>
              <input
                type="tel"
                required
                placeholder="017XXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#3D5254]">
                {bn ? 'জেলা' : 'District'}
              </label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className={INPUT_CLASS}
              >
                {BANGLADESH_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 w-full rounded-full bg-[#E07A2F] py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#C46018] disabled:opacity-60"
          >
            {submitting
              ? bn
                ? 'তৈরি হচ্ছে...'
                : 'Creating account...'
              : bn
                ? 'নিবন্ধন করুন'
                : 'Register'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#525859]">
          {bn ? 'আগে থেকেই অ্যাকাউন্ট আছে?' : 'Already have an account?'}{' '}
          <Link
            href="/login"
            className="font-semibold text-[#1B5E63] underline decoration-[#E3B877] underline-offset-4 transition-colors hover:text-[#124246]"
          >
            {bn ? 'লগইন করুন' : 'Login'}
          </Link>
        </p>
      </div>
    </div>
  );
}