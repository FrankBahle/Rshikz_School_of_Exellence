import {
  lazy,
  Suspense,
  useState,
  type FormEvent,
} from 'react';

import { useAuth } from '../context/AuthContext';

import {
  registerUser,
  loginUser,
  logoutUser,
  resetPassword,
  verifyEmail,
} from '../services/authService';

import './AuthPage.css';

const UserProfileForm = lazy(
  () => import('../components/UserProfileForm')
);

type AuthMode = 'login' | 'register' | 'reset';

interface AuthPageProps {
  initialMode?: 'login' | 'register';
  programmeId?: string | null;
}

export function AuthPage({
  initialMode = 'login',
  programmeId,
}: AuthPageProps) {
  const { user, loading } = useAuth();

  const [mode, setMode] =
    useState<AuthMode>(initialMode);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] =
    useState('');

  const [showPassword, setShowPassword] =
    useState(false);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // ==========================================
  // AUTHENTICATION MODE
  // ==========================================

  const changeMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setError('');
    setMessage('');
  };

  // ==========================================
  // REGISTRATION, LOGIN AND PASSWORD RESET
  // ==========================================

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError('');
    setMessage('');

    const cleanEmail = email.trim();

    if (!cleanEmail) {
      setError('Please enter your email address.');
      return;
    }

    if (mode === 'register') {
      if (password.length < 8) {
        setError(
          'Your password must contain at least eight characters.',
        );
        return;
      }

      if (password !== confirmPassword) {
        setError('Your passwords do not match.');
        return;
      }
    }

    setBusy(true);

    try {
      if (mode === 'register') {
        const credential = await registerUser(
          cleanEmail,
          password
        );

        try {
          await verifyEmail(credential.user);

          setMessage(
            'Your account has been created. Please check your email to verify your account.',
          );
        } catch {
          setMessage(
            'Your account has been created. Please request another verification email.',
          );
        }

      } else if (mode === 'login') {
        await loginUser(cleanEmail, password);

        setMessage(
          'You have signed in successfully.',
        );

      } else {
        await resetPassword(cleanEmail);

        setMessage(
          'If an account exists for this email address, password reset instructions will be sent.',
        );
      }

      setPassword('');
      setConfirmPassword('');
      setShowPassword(false);

    } catch {
      if (mode === 'login') {
        setError(
          'Unable to sign in. Please check your email and password and try again.',
        );

      } else if (mode === 'register') {
        setError(
          'Unable to create your account. Please check your details or try signing in.',
        );

      } else {
        setError(
          'Unable to process your password reset request. Please try again.',
        );
      }

    } finally {
      setBusy(false);
    }
  };

  // ==========================================
  // RESEND VERIFICATION EMAIL
  // ==========================================

  const handleVerification = async () => {
    if (!user || user.emailVerified) return;

    setError('');
    setMessage('');
    setBusy(true);

    try {
      await verifyEmail(user);

      setMessage(
        'A verification email has been sent. Please check your inbox and spam folder.',
      );

    } catch {
      setError(
        'Unable to send a verification email. Please wait a moment and try again.',
      );

    } finally {
      setBusy(false);
    }
  };

  // ==========================================
  // CHECK EMAIL VERIFICATION STATUS
  // ==========================================

  const checkVerification = async () => {
    if (!user) return;

    setError('');
    setMessage('');
    setBusy(true);

    try {
      await user.reload();
      await user.getIdToken(true);

      if (user.emailVerified) {
        setMessage(
          'Your email has been verified successfully. You may now complete your profile.',
        );

      } else {
        setError(
          'Your email has not been verified yet. Please use the verification link sent to your email.',
        );
      }

    } catch {
      setError(
        'Unable to check your verification status. Please try again.',
      );

    } finally {
      setBusy(false);
    }
  };

  // ==========================================
  // SIGN OUT
  // ==========================================

  const handleLogout = async () => {
    setError('');
    setMessage('');
    setBusy(true);

    try {
      await logoutUser();

      setEmail('');
      changeMode('login');

      setMessage(
        'You have signed out successfully.',
      );

    } catch {
      setError(
        'Unable to sign out. Please try again.',
      );

    } finally {
      setBusy(false);
    }
  };

  // ==========================================
  // APPLICANT PORTAL
  // ==========================================

  return (
    <section className="auth-page">

      {/* LEFT VISUAL PANEL */}

      <div className="auth-visual">
        <div className="auth-visual-content">

          <h2>
            Your future.
            <em>By design.</em>
          </h2>

          <p>
            R.Shikz School of Excellence
          </p>

        </div>
      </div>

      {/* RIGHT APPLICANT PANEL */}

      <div className="auth-form-panel">
        <div className="auth-card">

          <span className="auth-eyebrow">
            APPLICANT PORTAL
          </span>

          {loading ? (
            <p role="status">
              Checking your session...
            </p>

          ) : user ? (

            /* AUTHENTICATED APPLICANT */

            <>
              <h1>My account.</h1>

              <p className="auth-description">
                Welcome to your applicant account.
              </p>

              <div className="auth-account-details">

                <span>Email address</span>

                <strong>
                  {user.email}
                </strong>

                <span>Verification status</span>

                <strong
                  className={
                    user.emailVerified
                      ? 'auth-verified'
                      : 'auth-pending'
                  }
                >
                  {user.emailVerified
                    ? 'Email verified'
                    : 'Verification pending'}
                </strong>

              </div>

              {/* VERIFICATION CONTROLS */}

              {!user.emailVerified && (
                <>
                  {programmeId && (
                    <p className="auth-description">
                      Your programme selection has been
                      retained for this session.
                    </p>
                  )}

                  <button
                    type="button"
                    className="auth-submit"
                    onClick={checkVerification}
                    disabled={busy}
                  >
                    {busy
                      ? 'Please wait...'
                      : "I've verified my email"}
                  </button>

                  <button
                    type="button"
                    className="auth-link"
                    onClick={handleVerification}
                    disabled={busy}
                  >
                    Resend verification email
                  </button>
                </>
              )}

              {/* PERSONAL PROFILE AND APPLICATIONS */}

              {user.emailVerified && (
                <Suspense
                  fallback={
                    <p role="status">
                      Loading your profile...
                    </p>
                  }
                >
                  <UserProfileForm
                    key={user.uid}
                    user={user}
                    programmeId={programmeId}
                  />
                </Suspense>
              )}

              {/* SIGN OUT */}

              <button
                type="button"
                className="auth-secondary"
                onClick={handleLogout}
                disabled={busy}
              >
                Sign out
              </button>

            </>

          ) : (

            /* LOGIN, REGISTRATION AND PASSWORD RESET */

            <>
              <h1>
                {mode === 'register'
                  ? 'Begin your journey.'
                  : mode === 'reset'
                    ? 'Reset your password.'
                    : 'Welcome back.'}
              </h1>

              <p className="auth-description">
                {mode === 'register'
                  ? 'Create your applicant account to continue your application.'
                  : mode === 'reset'
                    ? 'Enter your email address to receive password reset instructions.'
                    : 'Sign in to your applicant account.'}
              </p>

              <form
                className="auth-form"
                onSubmit={handleSubmit}
              >

                {/* EMAIL ADDRESS */}

                <div className="auth-field">

                  <label htmlFor="auth-email">
                    Email address
                  </label>

                  <input
                    id="auth-email"
                    type="email"
                    placeholder="Enter your email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) =>
                      setEmail(event.target.value)
                    }
                    disabled={busy}
                    required
                  />

                </div>

                {/* PASSWORD */}

                {mode !== 'reset' && (
                  <div className="auth-field">

                    <label htmlFor="auth-password">
                      Password
                    </label>

                    <div className="auth-password-field">

                      <input
                        id="auth-password"
                        type={
                          showPassword
                            ? 'text'
                            : 'password'
                        }
                        placeholder="Enter your password"
                        autoComplete={
                          mode === 'register'
                            ? 'new-password'
                            : 'current-password'
                        }
                        minLength={
                          mode === 'register'
                            ? 8
                            : undefined
                        }
                        value={password}
                        onChange={(event) =>
                          setPassword(
                            event.target.value,
                          )
                        }
                        disabled={busy}
                        required
                      />

                      <button
                        type="button"
                        className="auth-password-toggle"
                        aria-label={
                          showPassword
                            ? 'Hide password'
                            : 'Show password'
                        }
                        aria-pressed={showPassword}
                        onClick={() =>
                          setShowPassword(
                            (previous) => !previous,
                          )
                        }
                        disabled={busy}
                      >
                        {showPassword
                          ? 'Hide'
                          : 'Show'}
                      </button>

                    </div>
                  </div>
                )}

                {/* CONFIRM PASSWORD */}

                {mode === 'register' && (
                  <div className="auth-field">

                    <label htmlFor="auth-confirm-password">
                      Confirm password
                    </label>

                    <input
                      id="auth-confirm-password"
                      type={
                        showPassword
                          ? 'text'
                          : 'password'
                      }
                      placeholder="Repeat your password"
                      autoComplete="new-password"
                      minLength={8}
                      value={confirmPassword}
                      onChange={(event) =>
                        setConfirmPassword(
                          event.target.value,
                        )
                      }
                      disabled={busy}
                      required
                    />

                    <p className="auth-hint">
                      Use at least eight characters.
                    </p>

                  </div>
                )}

                {/* PRIMARY ACTION */}

                <button
                  type="submit"
                  className="auth-submit"
                  disabled={busy}
                >
                  {busy
                    ? 'Please wait...'
                    : mode === 'register'
                      ? 'Create account'
                      : mode === 'reset'
                        ? 'Send reset instructions'
                        : 'Sign in'}
                </button>

              </form>

              {/* ALTERNATIVE AUTHENTICATION ACTIONS */}

              <div className="auth-switch">

                {mode === 'login' ? (
                  <>
                    <p>
                      Don't have an account?
                    </p>

                    <button
                      type="button"
                      className="auth-secondary"
                      onClick={() =>
                        changeMode('register')
                      }
                      disabled={busy}
                    >
                      Create an account
                    </button>

                    <button
                      type="button"
                      className="auth-link"
                      onClick={() =>
                        changeMode('reset')
                      }
                      disabled={busy}
                    >
                      Forgot password?
                    </button>
                  </>

                ) : (
                  <>
                    <p>
                      {mode === 'register'
                        ? 'Already have an account?'
                        : 'Remember your password?'}
                    </p>

                    <button
                      type="button"
                      className="auth-secondary"
                      onClick={() =>
                        changeMode('login')
                      }
                      disabled={busy}
                    >
                      Back to sign in
                    </button>
                  </>
                )}

              </div>
            </>
          )}

          {/* FEEDBACK MESSAGES */}

          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          {message && (
            <p className="auth-message" role="status">
              {message}
            </p>
          )}

        </div>
      </div>
    </section>
  );
}

export default AuthPage;