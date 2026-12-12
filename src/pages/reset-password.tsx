import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { AuthShell, PasswordInput, SubmitButton, ErrorNote } from './auth-shared';

export function ResetPasswordPage() {
  const { updatePassword, session } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    setError(null);
    const { error } = await updatePassword(password);
    setLoading(false);
    if (error) {
      setError(error);
      return;
    }
    navigate('/dashboard');
  }

  return (
    <AuthShell
      title="Choose a new password"
      subtitle="Pick something strong — at least 6 characters."
      footer={
        <Link to="/login" className="font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400">
          Back to sign in
        </Link>
      }
    >
      {!session ? (
        <p className="rounded-xl border border-amber-300/60 bg-amber-50/70 px-3.5 py-2.5 text-sm text-amber-800 backdrop-blur-md dark:border-amber-500/25 dark:bg-amber-950/50 dark:text-amber-200">
          This reset link is missing or has expired. Request a new one from the{' '}
          <Link to="/forgot-password" className="font-semibold underline">
            forgot password page
          </Link>
          .
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <ErrorNote message={error} />
          <div>
            <label htmlFor="password" className="label">New password</label>
            <PasswordInput value={password} onChange={setPassword} autoFocus autoComplete="new-password" />
          </div>
          <SubmitButton loading={loading} label="Update password" />
        </form>
      )}
    </AuthShell>
  );
}
