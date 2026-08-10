import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { CheckCircle2 } from 'lucide-react';

export const ResetPasswordForm: React.FC = () => {
  const { updatePassword, clearPasswordRecovery } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      await updatePassword(password);
      setDone(true);
    } catch (err: any) {
      setError(err.message || 'Could not update password. The reset link may have expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-ink bg-dot-grid px-4">
      <div className="flex items-center gap-2.5 mb-8">
        <svg viewBox="0 0 28 28" className="h-8 w-8" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="28" height="28" rx="7" fill="#FAF8F4" />
          <path d="M7 18V10l4.5 3.5L16 10l5 3.5" stroke="#12141C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="text-lg font-display font-semibold text-paper tracking-tight">SkillSyncer</span>
      </div>
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl text-center">Set a new password</CardTitle>
          <p className="text-ink-muted text-center">Choose a new password for your account.</p>
        </CardHeader>
        <CardContent>
          {done ? (
            <div className="flex flex-col items-center text-center gap-3 py-4">
              <div className="w-12 h-12 rounded-full bg-match-light flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6 text-match-dark" />
              </div>
              <p className="text-ink font-medium">Password updated</p>
              <p className="text-ink-muted text-sm">You're signed in with your new password.</p>
              <Button className="mt-2" onClick={clearPasswordRecovery}>
                Continue to SkillSyncer
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="New password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Enter a new password"
                helperText="Must be at least 8 characters"
              />
              <Input
                label="Confirm new password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                placeholder="Re-enter your new password"
              />

              {error && (
                <div className="p-3 bg-gap-light border border-gap/20 rounded-lg">
                  <p className="text-gap-dark text-sm">{error}</p>
                </div>
              )}

              <Button type="submit" isLoading={loading} className="w-full">
                Update password
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
