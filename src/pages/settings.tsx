import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/lib/toast';
import { Spinner } from '@/components/ui';
import { getPlan } from '@/lib/plans';
import { formatNumber } from '@/lib/utils';

export function SettingsPage() {
  const { user, profile, refreshProfile } = useAuth();
  const { toast } = useToast();
  const [fullName, setFullName] = useState('');
  const [saving, setSaving] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    setFullName(profile?.full_name ?? '');
  }, [profile]);

  async function handleProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: fullName.trim(), updated_at: new Date().toISOString() })
      .eq('id', user!.id);
    setSaving(false);
    if (error) return toast('Could not save your profile.', 'error');
    await refreshProfile();
    toast('Profile updated.', 'success');
  }

  async function handlePassword(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword.length < 6) return toast('Password must be at least 6 characters.', 'error');
    setSavingPassword(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setSavingPassword(false);
    if (error) return toast(error.message, 'error');
    setNewPassword('');
    toast('Password updated.', 'success');
  }

  const plan = getPlan(profile?.plan);

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-2xl font-extrabold text-ink-900 dark:text-white">Account settings</h1>
      <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">Manage your profile and sign-in details.</p>

      <form onSubmit={handleProfile} className="card mt-6 space-y-4 p-6">
        <h2 className="font-display font-bold text-ink-900 dark:text-white">Profile</h2>
        <div>
          <label htmlFor="settings-name" className="label">Full name</label>
          <input
            id="settings-name"
            className="input"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            maxLength={80}
          />
        </div>
        <div>
          <label htmlFor="settings-email" className="label">Email</label>
          <input id="settings-email" className="input opacity-60" value={profile?.email ?? user?.email ?? ''} disabled />
          <p className="mt-1.5 text-xs text-ink-400">Email changes are not supported yet.</p>
        </div>
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving && <Spinner className="h-4 w-4" />} Save profile
        </button>
      </form>

      <form onSubmit={handlePassword} className="card mt-5 space-y-4 p-6">
        <h2 className="font-display font-bold text-ink-900 dark:text-white">Password</h2>
        <div>
          <label htmlFor="settings-password" className="label">New password</label>
          <input
            id="settings-password"
            type="password"
            className="input"
            placeholder="••••••••"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            autoComplete="new-password"
          />
        </div>
        <button type="submit" className="btn-primary" disabled={savingPassword}>
          {savingPassword && <Spinner className="h-4 w-4" />} Update password
        </button>
      </form>

      <div className="card mt-5 p-6">
        <h2 className="font-display font-bold text-ink-900 dark:text-white">Account</h2>
        <dl className="mt-3 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink-500 dark:text-ink-400">Plan</dt>
            <dd className="font-semibold text-ink-900 dark:text-white">{plan.name}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-500 dark:text-ink-400">QR code limit</dt>
            <dd className="font-semibold text-ink-900 dark:text-white">{formatNumber(plan.qrLimit)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-500 dark:text-ink-400">Member since</dt>
            <dd className="font-semibold text-ink-900 dark:text-white">
              {profile ? new Date(profile.created_at).toLocaleDateString() : '—'}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
