import { FormEvent, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import { changeMyPassword } from '../services/userService';

export function Profile() {
  const { user } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const initials = user?.name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase() || 'RH';
  const canChangePassword = user?.role === 'USER' || user?.role === 'SUPPORT';

  async function handlePasswordChange(event: FormEvent) {
    event.preventDefault();
    setError('');
    setMessage('');
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }
    setSaving(true);
    try {
      await changeMyPassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setMessage('Password updated. Use your new password next time you sign in.');
    } catch (requestError: unknown) {
      setError((requestError as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Unable to update your password.');
    } finally {
      setSaving(false);
    }
  }

  return <section className="mx-auto max-w-[950px] py-1">
    <div className="mb-8"><p className="mb-3 text-xs font-bold tracking-wide text-[#ee7b5b]">ACCOUNT</p><h1 className="text-3xl font-bold tracking-tight text-[#172c44] sm:text-4xl">Profile</h1><p className="mt-2 text-base text-[#68819c]">Your workspace account details.</p></div>
    <article className="rounded-2xl border border-[#d5e0ea] bg-white p-6 sm:p-9">
      <div className="mb-8 flex items-center gap-4"><span className="grid h-14 w-14 place-items-center rounded-full bg-[#deecf8] text-base font-extrabold text-[#29415a]">{initials}</span><div><h2 className="text-xl font-bold">{user?.name}</h2><p className="mt-1 text-sm text-[#68819c]">{user?.role === 'ADMIN' ? 'Administrator' : user?.role} · joined {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-CA') : '—'}</p></div></div>
      <dl className="grid gap-6 border-t border-[#dbe5ee] pt-7 md:grid-cols-2"><div><dt className="text-sm font-bold text-[#7189a2]">Full name</dt><dd className="mt-2 text-lg font-bold text-[#172c44]">{user?.name}</dd></div><div><dt className="text-sm font-bold text-[#7189a2]">Email address</dt><dd className="mt-2 break-all text-lg font-bold text-[#172c44]">{user?.email}</dd></div></dl>
    </article>
    {canChangePassword && <article className="mt-6 rounded-2xl border border-[#d5e0ea] bg-white p-6 sm:p-9">
      <h2 className="text-xl font-bold text-[#172c44]">Change password</h2><p className="mt-1 text-sm text-[#68819c]">Replace the temporary password created by your administrator.</p>
      <form className="mt-6 space-y-5" onSubmit={handlePasswordChange}>
        <PasswordField label="Current password" value={currentPassword} onChange={setCurrentPassword} show={showPasswords} toggle={() => setShowPasswords(!showPasswords)} />
        <div className="grid gap-5 md:grid-cols-2"><PasswordField label="New password" value={newPassword} onChange={setNewPassword} show={showPasswords} toggle={() => setShowPasswords(!showPasswords)} /><PasswordField label="Confirm new password" value={confirmPassword} onChange={setConfirmPassword} show={showPasswords} toggle={() => setShowPasswords(!showPasswords)} /></div>
        {error && <p className="text-sm font-medium text-red-600">{error}</p>}{message && <p className="text-sm font-medium text-emerald-700">{message}</p>}
        <button disabled={saving} className="w-full rounded-xl bg-[#ee7b5b] px-5 py-3 font-bold text-white disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">{saving ? 'Updating…' : 'Update password'}</button>
      </form>
    </article>}
  </section>;
}

function PasswordField({ label, value, onChange, show, toggle }: { label: string; value: string; onChange: (value: string) => void; show: boolean; toggle: () => void }) {
  return <label className="block text-sm font-bold text-[#29415a]">{label}<span className="relative mt-2 block"><input required minLength={8} value={value} onChange={(event) => onChange(event.target.value)} type={show ? 'text' : 'password'} className="w-full rounded-xl border border-[#d5e0ea] px-4 py-3 pr-12 text-[#172c44] outline-none focus:border-[#ee7b5b]" /><button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={toggle} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7189a2]">{show ? <EyeOff size={19} /> : <Eye size={19} />}</button></span></label>;
}

