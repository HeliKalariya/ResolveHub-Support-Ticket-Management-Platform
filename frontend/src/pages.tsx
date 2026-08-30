import { useState } from 'react';
import { CircleUserRound, Eye, EyeOff } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import useAuth from './hooks/useAuth';
import { message } from './services/api';
import { googleAuthorizationUrl } from './services/authService';

const field = 'w-full rounded-xl border border-[#d5e0ea] px-4 py-3 outline-none transition focus:border-[#ee7b5b]';

export function Login() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState(location.search.includes('google_email_not_verified') ? 'Your Google email must be verified before it can be used.' : '');
  const [error, setError] = useState(location.search.includes('google_sign_in_failed') ? 'Google sign-in could not be completed. Please try again.' : '');
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setError(''); setNotice(''); setBusy(true);
    try {
      if (mode === 'login') { await login(email, password); navigate('/dashboard'); }
      else { await register(name, email, password); navigate('/verify-email?email=' + encodeURIComponent(email)); }
    } catch (requestError) { setError(message(requestError)); } finally { setBusy(false); }
  };

  return <main className="grid min-h-screen place-items-center bg-[#f3f7fb] p-4 sm:p-6"><form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-[#d5e0ea] bg-white p-5 shadow-sm sm:p-8">
    <h1 className="text-3xl font-extrabold text-[#172c44]">Resolve<span className="text-[#ee7b5b]">Hub</span></h1><p className="mb-7 mt-2 text-[#68819c]">Support. Track. Resolve.</p>
    {mode === 'register' && <input required value={name} onChange={(event) => setName(event.target.value)} placeholder="Full name" className={`${field} mb-3`} />}
    <input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email address" className={`${field} mb-3`} />
    <div className="relative"><input required minLength={8} type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" className={`${field} pr-12`} /><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3 rounded-md p-1 text-[#7189a2] hover:bg-slate-100 hover:text-[#ee7b5b]" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={20} /> : <Eye size={20} />}</button></div>
    {error && <p className="mt-3 text-sm text-red-600">{error}</p>}{notice && <p className="mt-3 text-sm text-emerald-700">{notice}</p>}
    <button disabled={busy} className="mt-5 w-full rounded-xl bg-[#ee7b5b] py-3 font-bold text-white disabled:opacity-50">{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
    {mode === 'login' && <><div className="my-5 flex items-center gap-3 text-xs text-[#7189a2] before:h-px before:flex-1 before:bg-[#dbe5ee] after:h-px after:flex-1 after:bg-[#dbe5ee]">OR</div><button type="button" onClick={() => { window.location.href = googleAuthorizationUrl(); }} className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#d5e0ea] py-3 font-bold text-[#29415a] hover:bg-[#f7faff]"><CircleUserRound size={19} />Continue with Google</button></>}
    <button type="button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); setNotice(''); }} className="mt-4 w-full text-sm font-bold text-[#ee7b5b]">{mode === 'login' ? 'Need an account? Register' : 'Already registered? Sign in'}</button>
  </form></main>;
}