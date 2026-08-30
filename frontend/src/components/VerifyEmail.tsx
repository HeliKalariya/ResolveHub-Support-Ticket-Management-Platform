import { FormEvent, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { resendVerification, verifyEmail } from '../services/authService';
import { message } from '../services/api';

export function VerifyEmail() {
  const [searchParams] = useSearchParams(); const [email, setEmail] = useState(searchParams.get('email') || ''); const [code, setCode] = useState(''); const [status, setStatus] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) { event.preventDefault(); setBusy(true); setError(''); setStatus(''); try { setStatus((await verifyEmail(email, code)).message); } catch (requestError) { setError(message(requestError)); } finally { setBusy(false); } }
  async function resendCode() { if (!email) { setError('Enter your email address before requesting a new code.'); return; } setBusy(true); setError(''); setStatus(''); try { setStatus((await resendVerification(email)).message || 'A new verification code has been sent.'); setCode(''); } catch (requestError) { setError(message(requestError)); } finally { setBusy(false); } }
  return <main className="grid min-h-screen place-items-center bg-[#f3f7fb] p-4 sm:p-6"><form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-[#d5e0ea] bg-white p-5 text-center shadow-sm sm:p-8">
    <h1 className="text-2xl font-extrabold text-[#172c44]">Verify your email</h1><p className="mt-3 text-sm text-[#68819c]">We sent a six-digit code to your email address.</p>
    <label className="mt-6 block text-left text-sm font-bold text-[#29415a]">Email address<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 w-full rounded-xl border border-[#d5e0ea] px-4 py-3 font-normal outline-none focus:border-[#ee7b5b]" /></label>
    <label className="mt-4 block text-left text-sm font-bold text-[#29415a]">Verification code<input required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))} placeholder="000000" className="mt-2 w-full rounded-xl border border-[#d5e0ea] px-4 py-3 text-center font-mono text-2xl tracking-[0.4em] outline-none focus:border-[#ee7b5b]" /></label>
    {error && <p className="mt-4 text-left text-sm text-red-700">{error}</p>}{status && <p className="mt-4 text-left text-sm text-emerald-700">{status}</p>}
    <button disabled={busy || code.length !== 6} className="mt-6 w-full rounded-xl bg-[#ee7b5b] py-3 font-bold text-white disabled:opacity-50">{busy ? 'Please wait…' : 'Verify email'}</button><p className="mt-5 text-sm text-[#68819c]">Did not receive the code?</p><button type="button" disabled={busy || !email} onClick={resendCode} className="mt-2 font-bold text-[#ee7b5b] hover:text-[#c95739] disabled:cursor-not-allowed disabled:opacity-50">{busy ? 'Please wait…' : 'Resend verification code'}</button><Link to="/login" className="mt-5 inline-block text-sm font-bold text-[#ee7b5b]">Back to sign in</Link>
  </form></main>;
}