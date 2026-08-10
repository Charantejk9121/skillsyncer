import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { ArrowLeft, MailCheck } from 'lucide-react';

interface AuthFormProps {
  onSuccess: () => void;
}

type Mode = 'login' | 'signup' | 'forgot';

const Logo = () => (
  <div className="flex items-center gap-2.5 mb-8">
    <svg viewBox="0 0 28 28" className="h-8 w-8" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="28" height="28" rx="7" fill="#FAF8F4" />
      <path d="M7 18V10l4.5 3.5L16 10l5 3.5" stroke="#12141C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    <span className="text-lg font-display font-semibold text-paper tracking-tight">SkillSyncer</span>
  </div>
);

export const AuthForm: React.FC<AuthFormProps> = ({ onSuccess }) => {
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const { signIn, signUp, resetPassword } = useAuth();

  const switchMode = (next: Mode) => {
    setMode(next);
    setError('');
    setResetSent(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (mode === 'login') {
        await signIn(email, password);
        onSuccess();
      } else if (mode === 'signup') {
        if (!fullName.trim()) {
          throw new Error('Full name is required');
        }
        await signUp(email, password, fullName);
        onSuccess();
      } else {
        if (!email.trim()) {
          throw new Error('Enter the email address on your account');
        }
        await resetPassword(email);
        setResetSent(true);
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  // Forgot-password screen
  if (mode === 'forgot') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-ink bg-dot-grid px-4">
        <Logo />
        <Card className="w-full max-w-md">
          <CardHeader>
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink mb-3"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to sign in
            </button>
            <CardTitle className="text-2xl text-center">Reset your password</CardTitle>
            <p className="text-ink-muted text-center">
              Enter the email on your account and we'll send you a reset link.
            </p>
          </CardHeader>

          <CardContent>
            {resetSent ? (
              <div className="flex flex-col items-center text-center gap-3 py-4">
                <div className="w-12 h-12 rounded-full bg-match-light flex items-center justify-center">
                  <MailCheck className="h-6 w-6 text-match-dark" />
                </div>
                <p className="text-ink font-medium">Check your inbox</p>
                <p className="text-ink-muted text-sm">
                  If an account exists for <span className="font-medium text-ink">{email}</span>, a reset
                  link is on its way. It can take a minute to arrive — check spam too.
                </p>
                <Button variant="outline" className="mt-2" onClick={() => switchMode('login')}>
                  Back to sign in
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  label="Email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="Enter your email"
                />

                {error && (
                  <div className="p-3 bg-gap-light border border-gap/20 rounded-lg">
                    <p className="text-gap-dark text-sm">{error}</p>
                  </div>
                )}

                <Button type="submit" isLoading={loading} className="w-full">
                  Send reset link
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  const isLogin = mode === 'login';

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-ink bg-dot-grid px-4">
      <Logo />
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl text-center">
            {isLogin ? 'Welcome back' : 'Create your account'}
          </CardTitle>
          <p className="text-ink-muted text-center">
            {isLogin
              ? 'Sign in to your SkillSyncer account'
              : 'Join thousands of job seekers'
            }
          </p>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <Input
                label="Full Name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                placeholder="Enter your full name"
              />
            )}

            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="Enter your email"
            />

            <div>
              <Input
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Enter your password"
                helperText={!isLogin ? 'Must be at least 8 characters' : undefined}
              />
              {isLogin && (
                <div className="mt-1.5 text-right">
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className="text-sm text-signal-dark hover:text-signal-dark/80 font-medium"
                  >
                    Forgot password?
                  </button>
                </div>
              )}
            </div>

            {error && (
              <div className="p-3 bg-gap-light border border-gap/20 rounded-lg">
                <p className="text-gap-dark text-sm">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              isLoading={loading}
              className="w-full"
            >
              {isLogin ? 'Sign In' : 'Create Account'}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => switchMode(isLogin ? 'signup' : 'login')}
              className="text-signal-dark hover:text-signal-dark/80 font-medium"
            >
              {isLogin
                ? "Don't have an account? Sign up"
                : 'Already have an account? Sign in'
              }
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
