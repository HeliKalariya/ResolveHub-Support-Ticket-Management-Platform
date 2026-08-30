import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { message } from '../../services/api';
import { create } from '../../services/ticketService';
import type { Category, Priority } from '../../types';

const categories: Category[] = ['TECHNICAL_ISSUE', 'ACCOUNT_ISSUE', 'BILLING', 'BUG_REPORT', 'FEATURE_REQUEST', 'OTHER'];
const priorities: Priority[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const label = 'mb-2 block text-sm font-bold text-[#172c44]';
const field = 'h-12 w-full rounded-xl border border-[#d5e0ea] bg-white px-4 text-base text-[#172c44] outline-none placeholder:text-[#92a2b3] focus:border-[#ee7b5b]';
const pretty = (value: string) => value.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());

export function CreateTicketPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState(''); const [category, setCategory] = useState<Category>('TECHNICAL_ISSUE'); const [priority, setPriority] = useState<Priority>('HIGH'); const [description, setDescription] = useState(''); const [submitting, setSubmitting] = useState(false); const [error, setError] = useState('');
  const submit = async (event: React.FormEvent) => { event.preventDefault(); setSubmitting(true); setError(''); try { const ticket = await create({ title, category, priority, description }); navigate(`/tickets/${ticket.id}`); } catch (err) { setError(message(err)); } finally { setSubmitting(false); } };
  return <section className="mx-auto max-w-[1080px] py-1"><div className="mb-8"><p className="mb-3 text-xs font-bold tracking-wide text-[#ee7b5b]">NEW REQUEST</p><h1 className="text-3xl font-bold tracking-tight text-[#172c44] sm:text-4xl">Tell us what happened.</h1><p className="mt-2 text-base text-[#68819c]">A clear description helps the right person pick this up quickly.</p></div><form onSubmit={submit} className="rounded-2xl border border-[#d5e0ea] bg-white p-6 sm:p-9"><label className={label}>Subject<input required maxLength={150} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="For example, Export freezes at 82%" className={field}/></label><label className={`${label} mt-6`}>What is this about?<select value={category} onChange={(event) => setCategory(event.target.value as Category)} className={field}>{categories.map((item) => <option key={item} value={item}>{pretty(item)}</option>)}</select></label><fieldset className="mt-6"><legend className={label}>How urgent is it?</legend><div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{priorities.map((item) => <button type="button" onClick={() => setPriority(item)} key={item} className={`h-12 rounded-xl border text-xs font-extrabold transition ${priority === item ? 'border-[#ee7b5b] bg-[#fff0eb] text-[#d85236]' : 'border-[#d5e0ea] bg-white text-[#172c44] hover:border-[#ee7b5b]'}`}>{item}</button>)}</div></fieldset><label className={`${label} mt-6`}>Description<textarea required maxLength={10000} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Include what you expected, what happened, and any steps that help us reproduce it." className="min-h-48 w-full rounded-xl border border-[#d5e0ea] bg-white p-4 text-base text-[#172c44] outline-none placeholder:text-[#92a2b3] focus:border-[#ee7b5b]"/></label>{error && <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</div>}<div className="mt-6 flex flex-col-reverse gap-3 border-t border-[#dbe5ee] pt-6 sm:flex-row sm:justify-end sm:gap-5"><button type="button" onClick={() => navigate('/tickets')} className="w-full rounded-xl border border-[#d5e0ea] px-5 py-3 text-center font-bold text-[#637d99] sm:w-auto sm:border-0 sm:px-0 sm:py-0">Cancel</button><button disabled={submitting || !title.trim() || !description.trim()} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#ee7b5b] px-5 py-3 font-bold text-white shadow-[0_6px_13px_rgba(238,123,91,0.22)] disabled:opacity-50 sm:w-auto"><Plus size={19}/>{submitting ? 'Creating…' : 'Create ticket'}</button></div></form></section>;
}


