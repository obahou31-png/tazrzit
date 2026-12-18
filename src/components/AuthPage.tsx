import React, { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
  User,
} from 'firebase/auth';
import { AlertCircle, Check, KeyRound, Mail, RefreshCw, ShieldCheck } from 'lucide-react';
import { MARKETPLACE_TRANSLATIONS } from '../data/marketplaceTranslations';
import { auth, googleProvider } from '../firebase';
import { Locale } from '../types/sizing';
import { BrandLogo } from './BrandLogo';

interface AuthPageProps {
  locale: Locale;
  currentUser: User | null;
  onSuccessNavigate: () => void;
}

type AuthMode = 'signin' | 'signup' | 'forgot';

export const AuthPage: React.FC<AuthPageProps> = ({
  locale,
  currentUser,
  onSuccessNavigate,
}) => {
  const mt = MARKETPLACE_TRANSLATIONS[locale];
  const [mode, setMode] = useState<AuthMode>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setInfoMsg('');
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      if (cred.user.emailVerified) {
        onSuccessNavigate();
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setInfoMsg('');
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (fullName.trim()) {
        await updateProfile(cred.user, { displayName: fullName.trim() });
      }
      await sendEmailVerification(cred.user);
      setInfoMsg(mt.verificationSentToast);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to register account.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setInfoMsg('');
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setInfoMsg(mt.resetEmailSent);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send recovery email.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      await signInWithPopup(auth, googleProvider);
      onSuccessNavigate();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Google authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!currentUser) return;
    setLoading(true);
    setErrorMsg('');
    try {
      await sendEmailVerification(currentUser);
      setInfoMsg(mt.verificationSentToast);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to resend email.');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckVerified = async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      await currentUser.reload();
      if (auth.currentUser?.emailVerified) {
        onSuccessNavigate();
      } else {
        setErrorMsg('Email is not verified yet. Please check your inbox and spam folder.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Unverified signed-in gate
  if (currentUser && !currentUser.emailVerified) {
    return (
      <main className="mx-auto max-w-lg px-4 py-16">
        <div className="border border-[#C9A661]/60 bg-[#131518] p-8">
          <div className="flex items-center gap-3 text-[#DFC080]">
            <Mail className="h-5 w-5" />
            <h1 className="font-display text-2xl font-semibold">{mt.verifyEmailBannerTitle}</h1>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#D9C8AD]">
            {mt.verifyEmailBannerBody}
          </p>
          <p className="font-data mt-3 text-xs text-[#C9A661]">{currentUser.email}</p>

          {errorMsg && (
            <p className="mt-4 text-xs text-[#E07A7A]">{errorMsg}</p>
          )}
          {infoMsg && (
            <p className="mt-4 flex items-center gap-1.5 text-xs text-[#DFC080]">
              <Check className="h-3.5 w-3.5" />
              <span>{infoMsg}</span>
            </p>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={loading}
              onClick={handleCheckVerified}
              className="inline-flex cursor-pointer items-center gap-2 border border-[#C9A661] bg-[#C9A661] px-4 py-2.5 text-xs font-semibold text-[#0B0C0E] hover:bg-[#DFC080]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>{mt.refreshVerificationBtn}</span>
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={handleResendVerification}
              className="cursor-pointer border border-[#2D3138] bg-[#1B1D22] px-4 py-2.5 text-xs font-medium text-[#F5F0E8] hover:border-[#C9A661]"
            >
              {mt.resendVerificationBtn}
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-md px-4 py-12 sm:py-16">
      <div className="border border-[#2D3138] bg-[#131518] p-7 sm:p-9">
        <div className="flex justify-center">
          <BrandLogo alt="TAZRZIT" size="header" />
        </div>

        <h1 className="font-display mt-5 text-center text-3xl font-semibold text-[#F5F0E8]">
          {mode === 'signin'
            ? mt.signInTitle
            : mode === 'signup'
              ? mt.signUpTitle
              : mt.forgotPasswordTitle}
        </h1>

        {errorMsg && (
          <div className="mt-4 flex items-start gap-2 border border-[#E07A7A]/50 bg-[#E07A7A]/10 p-3 text-xs text-[#F5C6C6]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {infoMsg && (
          <div className="mt-4 flex items-start gap-2 border border-[#C9A661]/60 bg-[#C9A661]/10 p-3 text-xs text-[#DFC080]">
            <Check className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{infoMsg}</span>
          </div>
        )}

        {mode === 'signin' && (
          <form onSubmit={handleSignIn} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#C2C8D0]">{mt.emailLabel}</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full border border-[#2D3138] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-[#F5F0E8] focus:border-[#C9A661] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#C2C8D0]">{mt.passwordLabel}</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full border border-[#2D3138] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-[#F5F0E8] focus:border-[#C9A661] focus:outline-none"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setMode('forgot');
                  setErrorMsg('');
                  setInfoMsg('');
                }}
                className="cursor-pointer text-xs text-[#DFC080] hover:underline"
              >
                {mt.forgotPasswordLink}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full cursor-pointer border border-[#C9A661] bg-[#C9A661] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#0B0C0E] hover:bg-[#DFC080]"
            >
              {mt.signInBtn}
            </button>
          </form>
        )}

        {mode === 'signup' && (
          <form onSubmit={handleSignUp} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#C2C8D0]">{mt.fullNameLabel}</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1.5 w-full border border-[#2D3138] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-[#F5F0E8] focus:border-[#C9A661] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#C2C8D0]">{mt.emailLabel}</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full border border-[#2D3138] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-[#F5F0E8] focus:border-[#C9A661] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#C2C8D0]">{mt.passwordLabel}</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full border border-[#2D3138] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-[#F5F0E8] focus:border-[#C9A661] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full cursor-pointer border border-[#C9A661] bg-[#C9A661] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#0B0C0E] hover:bg-[#DFC080]"
            >
              {mt.signUpBtn}
            </button>
          </form>
        )}

        {mode === 'forgot' && (
          <form onSubmit={handleForgot} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#C2C8D0]">{mt.emailLabel}</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full border border-[#2D3138] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-[#F5F0E8] focus:border-[#C9A661] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 border border-[#C9A661] bg-[#C9A661] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#0B0C0E] hover:bg-[#DFC080]"
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span>{mt.sendResetEmailBtn}</span>
            </button>
          </form>
        )}

        {/* Google Auth */}
        {mode !== 'forgot' && (
          <div className="mt-5 border-t border-[#2D3138] pt-5">
            <button
              type="button"
              disabled={loading}
              onClick={handleGoogle}
              className="flex w-full cursor-pointer items-center justify-center gap-2 border border-[#2D3138] bg-[#1B1D22] px-4 py-3 text-xs font-semibold text-[#F5F0E8] hover:border-[#C9A661]"
            >
              <ShieldCheck className="h-4 w-4 text-[#C9A661]" />
              <span>{mt.continueWithGoogle}</span>
            </button>
          </div>
        )}

        <div className="mt-5 text-center text-xs">
          {mode === 'signin' ? (
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setErrorMsg('');
                setInfoMsg('');
              }}
              className="cursor-pointer text-[#D9C8AD] hover:text-[#DFC080]"
            >
              {mt.switchToSignUp}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setErrorMsg('');
                setInfoMsg('');
              }}
              className="cursor-pointer text-[#D9C8AD] hover:text-[#DFC080]"
            >
              {mt.switchToSignIn}
            </button>
          )}
        </div>
      </div>
    </main>
  );
};
