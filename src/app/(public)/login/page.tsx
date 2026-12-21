'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, Leaf } from 'lucide-react';
import { toast } from 'sonner';
import { authClient } from '@/lib/auth-client';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';

const INPUT_CLASS =
  'mt-1.5 w-full rounded-xl border border-[#E6DFD2] bg-white px-3.5 py-2.5 text-sm text-[#1A1A1A] outline-none transition-colors placeholder:text-[#787F80] focus:border-[#1B5E63] [&:-webkit-autofill]:shadow-[inset_0_0_0_1000px_#ffffff] [&:-webkit-autofill]:[-webkit-text-fill-color:#1A1A1A]';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || searchParams.get('next');
  const { refreshAuth } = useAuth();
  const { lang } = useLanguage();
  const bn = lang === 'bn';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await authClient.signIn.email({ email, password });
      if (res.error) {
        toast.error(res.error.message || 'Invalid email or password');
        return;
      }
      const user = await refreshAuth();
      toast.success(bn ? 'স্বাগতম!' : 'Welcome back!');
      if (redirect) {
        router.push(redirect);
      } else if (user?.role === 'admin') {
        router.push('/dashboard/admin');
      } else if (user?.role === 'operator') {
        router.push('/dashboard/operator');
      } else {
        router.push('/dashboard/user');
      }
    } catch {
      toast.error(bn ? 'লগইন ব্যর্থ হয়েছে। আবার চেষ্টা করুন।' : 'Login failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await authClient.signIn.social({
        provider: 'google',
        callbackURL: `${window.location.origin}${redirect || '/dashboard/user'}`,
      });
    } catch {
      toast.error(
        bn
          ? 'এই মুহূর্তে গুগল সাইন-ইন পাওয়া যাচ্ছে না।'
          : 'Google sign-in is not available right now.',
      );
    }
  };

  return (
    <div
      className="flex min-h-[78vh] w-full items-center justify-center px-5 py-12 sm:py-16"
      style={{
        background: 'linear-gradient(180deg, #FFF8EA 0%, #FCFCFA 45%, #FCFCFA 100%)',
      }}
    >
      <div className="w-full max-w-md rounded-3xl border border-[#E3B877]/70 bg-[#FFFDF8] p-7 shadow-[0_18px_42px_-28px_rgba(150,90,30,0.45)] sm:p-9">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1B5E63] text-white shadow-sm">
            <Leaf className="h-5 w-5" />
          </span>
          <span className="text-xs font-semibold text-[#C46018]">
            {bn ? 'কৃষিহাটে স্বাগতম' : 'Welcome back'}
          </span>
        </div>

        <h1 className="mt-4 text-2xl font-bold tracking-[-0.02em] text-[#1A1A1A]">
          {bn ? 'কৃষিহাটে সাইন ইন করুন' : 'Sign in to KrishiHaat'}
        </h1>
        <p className="mt-1.5 text-sm text-[#525859]">
          {bn
            ? 'আপনার প্রি-অর্ডার, ফসলের ব্যাচ বা ড্যাশবোর্ড পরিচালনা করুন।'
            : 'Manage your pre-orders, harvest batches, or dashboard.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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
                onChange={(e) => setPassword(e.target.value)}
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
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 w-full rounded-full bg-[#E07A2F] py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#C46018] disabled:opacity-60"
          >
            {submitting ? (bn ? 'সাইন ইন হচ্ছে...' : 'Signing in...') : bn ? 'লগইন' : 'Login'}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <span className="h-px flex-1 border-t border-dashed border-[#E3B877]/65" />
          <span className="text-[11px] font-medium text-[#787F80]">
            {bn ? 'অথবা' : 'or'}
          </span>
          <span className="h-px flex-1 border-t border-dashed border-[#E3B877]/65" />
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          className="inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-[#E6DFD2] bg-white py-2.5 text-sm font-semibold text-[#1A1A1A] transition-colors hover:border-[#1B5E63]/50 hover:bg-[#EAF2F2]/40"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
            />
          </svg>
          <span>{bn ? 'গুগল দিয়ে চালিয়ে যান' : 'Continue with Google'}</span>
        </button>

        <p className="mt-6 text-center text-sm text-[#525859]">
          {bn ? 'কৃষিহাটে নতুন?' : 'New to KrishiHaat?'}{' '}
          <Link
            href="/register"
            className="font-semibold text-[#1B5E63] underline decoration-[#E3B877] underline-offset-4 transition-colors hover:text-[#124246]"
          >
            {bn ? 'অ্যাকাউন্ট তৈরি করুন' : 'Create an account'}
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-sm text-[#525859]">Loading...</div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}