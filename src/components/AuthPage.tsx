import React, { useEffect, useState } from 'react';
import { sendEmailVerification, signInWithPopup } from 'firebase/auth';
import { AlertCircle, Check, KeyRound, Mail, RefreshCw, ShieldCheck } from 'lucide-react';
import { MARKETPLACE_TRANSLATIONS } from '../data/marketplaceTranslations';
import { auth, googleProvider } from '../firebase';
import {
  fetchCurrentSessionUser,
  forgotPasswordServer,
  resendVerificationServer,
  resetPasswordServer,
  signInServer,
  signUpServer,
  syncFirebaseSession,
  verifyEmailWithToken,
} from '../services/marketplaceService';
import { AuthenticatedUser } from '../types/marketplace';
import { Locale } from '../types/sizing';
import { BrandLogo } from './BrandLogo';

interface AuthPageProps {
  locale: Locale;
  currentUser: AuthenticatedUser | null;
  onAuthUpdated: (user: AuthenticatedUser, isAdmin: boolean) => void;
  onSuccessNavigate: () => void;
}

type AuthMode = 'signin' | 'signup' | 'forgot' | 'reset';

export const AuthPage: React.FC<AuthPageProps> = ({
  locale,
  currentUser,
  onAuthUpdated,
  onSuccessNavigate,
}) => {
  const mt = MARKETPLACE_TRANSLATIONS[locale];
  const [mode, setMode] = useState<AuthMode>('signin');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  const [verifyTokenInput, setVerifyTokenInput] = useState('');
  const [resetTokenInput, setResetTokenInput] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  // Support URL query links (?verifyToken=... or ?resetToken=...)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const vTok = params.get('verifyToken');
    const rTok = params.get('resetToken');
    if (vTok) {
      setVerifyTokenInput(vTok);
    } else if (rTok) {
      setResetTokenInput(rTok);
      setMode('reset');
    }
  }, []);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setInfoMsg('');
    try {
      const res = await signInServer({
        email: email.trim(),
        password,
        rememberMe,
      });
      onAuthUpdated(res.user, res.isAdmin);
      if (res.user.emailVerified) {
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
    setErrorMsg('');
    setInfoMsg('');
    if (password !== passwordConfirmation) {
      setErrorMsg('Password and confirmation do not match.');
      return;
    }
    setLoading(true);
    try {
      const res = await signUpServer({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        passwordConfirmation,
        preferredLocale: locale,
        rememberMe,
      });
      onAuthUpdated(res.user, res.isAdmin);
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
      const msg = await forgotPasswordServer(email.trim());
      setInfoMsg(msg || mt.resetEmailSent);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send recovery email.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    if (password !== passwordConfirmation) {
      setErrorMsg('Password confirmation does not match.');
      return;
    }
    setLoading(true);
    try {
      const msg = await resetPasswordServer({
        token: resetTokenInput.trim(),
        newPassword: password,
        passwordConfirmation,
      });
      setInfoMsg(msg);
      setMode('signin');
      setPassword('');
      setPasswordConfirmation('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reset password.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    setErrorMsg('');
    setInfoMsg('');
    try {
      await signInWithPopup(auth, googleProvider);
      const synced = await syncFirebaseSession();
      if (synced) {
        onAuthUpdated(synced.user, synced.isAdmin);
      }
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
      if (auth.currentUser) {
        await sendEmailVerification(auth.currentUser);
      }
      const msg = await resendVerificationServer();
      setInfoMsg(msg || mt.verificationSentToast);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to resend verification email.');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckVerified = async () => {
    if (!currentUser) return;
    setLoading(true);
    setErrorMsg('');
    try {
      if (auth.currentUser) {
        await auth.currentUser.reload();
        if (auth.currentUser.emailVerified) {
          const synced = await syncFirebaseSession();
          if (synced) {
            onAuthUpdated(synced.user, synced.isAdmin);
            onSuccessNavigate();
            return;
          }
        }
      }
      const refreshed = await fetchCurrentSessionUser();
      if (refreshed?.user.emailVerified) {
        onAuthUpdated(refreshed.user, refreshed.isAdmin);
        onSuccessNavigate();
      } else {
        setErrorMsg('Email is not verified yet. Please check your inbox or enter your verification token below.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyByToken = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyTokenInput.trim()) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const updatedUser = await verifyEmailWithToken(verifyTokenInput.trim());
      onAuthUpdated(updatedUser, updatedUser.role === 'admin');
      onSuccessNavigate();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Verification token is invalid or expired.');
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

          {errorMsg && <p className="mt-4 text-xs text-[#E07A7A]">{errorMsg}</p>}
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

          <form onSubmit={handleVerifyByToken} className="mt-6 border-t border-[#2D3138] pt-4 space-y-2">
            <label className="block text-xs text-[#C2C8D0]">Verification Code / Token</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={verifyTokenInput}
                onChange={(e) => setVerifyTokenInput(e.target.value)}
                placeholder="Paste verification token..."
                className="font-data flex-1 border border-[#2D3138] bg-[#0B0C0E] px-3 py-2 text-xs text-[#F5F0E8]"
              />
              <button
                type="submit"
                disabled={loading}
                className="cursor-pointer border border-[#C9A661] bg-[#1B1D22] px-4 py-2 text-xs font-semibold text-[#DFC080]"
              >
                Verify
              </button>
            </div>
          </form>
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

            <div className="flex items-center justify-between gap-2">
              <label className="flex cursor-pointer items-center gap-2 text-xs text-[#C2C8D0]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="accent-[#C9A661]"
                />
                <span>{mt.rememberMeLabel}</span>
              </label>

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
              <label className="block text-xs font-medium text-[#C2C8D0]">{mt.phoneLabel}</label>
              <input
                type="tel"
                placeholder="+212 6..."
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1.5 w-full border border-[#2D3138] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-[#F5F0E8] focus:border-[#C9A661] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#C2C8D0]">{mt.passwordLabel}</label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full border border-[#2D3138] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-[#F5F0E8] focus:border-[#C9A661] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#C2C8D0]">
                {mt.confirmPasswordLabel}
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={passwordConfirmation}
                onChange={(e) => setPasswordConfirmation(e.target.value)}
                className="mt-1.5 w-full border border-[#2D3138] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-[#F5F0E8] focus:border-[#C9A661] focus:outline-none"
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs text-[#C2C8D0]">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="accent-[#C9A661]"
              />
              <span>{mt.rememberMeLabel}</span>
            </label>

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

            <div className="text-center">
              <button
                type="button"
                onClick={() => {
                  setMode('reset');
                  setErrorMsg('');
                  setInfoMsg('');
                }}
                className="cursor-pointer text-xs text-[#DFC080] hover:underline"
              >
                Already have a recovery token? Enter it here
              </button>
            </div>
          </form>
        )}

        {mode === 'reset' && (
          <form onSubmit={handleResetPassword} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#C2C8D0]">Recovery Token</label>
              <input
                type="text"
                required
                value={resetTokenInput}
                onChange={(e) => setResetTokenInput(e.target.value)}
                className="font-data mt-1.5 w-full border border-[#2D3138] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-[#F5F0E8] focus:border-[#C9A661] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#C2C8D0]">{mt.passwordLabel}</label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full border border-[#2D3138] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-[#F5F0E8] focus:border-[#C9A661] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#C2C8D0]">
                {mt.confirmPasswordLabel}
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={passwordConfirmation}
                onChange={(e) => setPasswordConfirmation(e.target.value)}
                className="mt-1.5 w-full border border-[#2D3138] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-[#F5F0E8] focus:border-[#C9A661] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 border border-[#C9A661] bg-[#C9A661] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#0B0C0E] hover:bg-[#DFC080]"
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span>Update Password</span>
            </button>
          </form>
        )}

        {/* Google Auth */}
        {mode !== 'forgot' && mode !== 'reset' && (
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
