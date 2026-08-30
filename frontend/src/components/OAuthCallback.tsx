import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { message } from '../services/api';

export function OAuthCallback() {
  const { completeGoogleLogin } = useAuth(); const [completed, setCompleted] = useState(false); const [error, setError] = useState('');
  useEffect(() => { const token = new URLSearchParams(window.location.hash.slice(1)).get('token'); if (!token) { setError('Google sign-in did not return an access token.'); return; } completeGoogleLogin(token).then(() => setCompleted(true)).catch((requestError) => setError(message(requestError))); }, [completeGoogleLogin]);
  if (completed) return <Navigate to="/dashboard" replace />;
  if (error) return <main className="grid min-h-screen place-items-center bg-[#f3f7fb] p-4"><div className="w-full max-w-md rounded-2xl border border-red-200 bg-white p-5 text-center sm:p-8"><h1 className="text-2xl font-bold text-[#172c44]">Google sign-in failed</h1><p className="mt-3 text-sm text-red-700">{error}</p><a className="mt-6 inline-block font-bold text-[#ee7b5b]" href="/login">Return to sign in</a></div></main>;
  return <main className="grid min-h-screen place-items-center bg-[#f3f7fb] p-4"><p className="font-bold text-[#29415a]">Signing you in with Google…</p></main>;
}