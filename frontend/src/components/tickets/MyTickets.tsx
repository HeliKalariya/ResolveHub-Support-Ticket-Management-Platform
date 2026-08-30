import { useEffect, useMemo, useState } from 'react';
import { Filter, Plus, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { message } from '../../services/api';
import { getMy } from '../../services/ticketService';
import type { Category, Priority, Status, Ticket } from '../../types';
import { Badge, Loading, pretty } from '../common';

const statuses: Array<Status | ''> = ['', 'OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
const priorities: Array<Priority | ''> = ['', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const categories: Array<Category | ''> = ['', 'TECHNICAL_ISSUE', 'ACCOUNT_ISSUE', 'BILLING', 'BUG_REPORT', 'FEATURE_REQUEST', 'OTHER'];

export function MyTickets() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<Status | ''>('');
  const [priority, setPriority] = useState<Priority | ''>('');
  const [category, setCategory] = useState<Category | ''>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getMy().then(setTickets).catch((requestError) => setError(message(requestError))).finally(() => setLoading(false));
  }, []);

  const visibleTickets = useMemo(() => tickets.filter((ticket) =>
    (!query || ticket.title.toLowerCase().includes(query.toLowerCase()) || String(ticket.id).includes(query)) &&
    (!status || ticket.status === status) &&
    (!priority || ticket.priority === priority) &&
    (!category || ticket.category === category)
  ), [tickets, query, status, priority, category]);

  if (loading) return <Loading />;

  return <section className="mx-auto max-w-[1500px]">
    <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <div><p className="mb-3 text-xs font-bold tracking-wide text-[#ee7b5b]">YOUR WORKSPACE</p><h1 className="text-3xl font-bold tracking-tight text-[#172c44] sm:text-4xl">My tickets</h1><p className="mt-2 text-base text-[#68819c]">Questions and requests you have raised with the team.</p></div>
      <Link to="/tickets/create" className="inline-flex w-fit items-center gap-2 rounded-xl bg-[#ee7b5b] px-5 py-3 font-bold text-white shadow-[0_6px_13px_rgba(238,123,91,0.25)] transition hover:bg-[#dc6d50]"><Plus size={19} />New ticket</Link>
    </div>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_176px_176px_194px]">
      <label className="relative"><Search size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#7189a2]" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search tickets..." className="h-13 w-full rounded-xl border border-[#d5e0ea] bg-white pl-11 pr-4 text-base outline-none placeholder:text-[#92a2b3] focus:border-[#ee7b5b]" /></label>
      <Select value={status} onChange={(value) => setStatus(value as Status | '')} options={statuses} label="All statuses" />
      <Select value={priority} onChange={(value) => setPriority(value as Priority | '')} options={priorities} label="All priorities" />
      <Select value={category} onChange={(value) => setCategory(value as Category | '')} options={categories} label="All categories" />
    </div>
    {error && <p className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
    <article className="mt-5 overflow-hidden rounded-2xl border border-[#d5e0ea] bg-white">
      <div className="flex items-center justify-between border-b border-[#dbe5ee] px-4 py-4 sm:px-6"><span className="font-mono text-sm text-[#637d99]">{visibleTickets.length} TICKET{visibleTickets.length === 1 ? '' : 'S'}</span><Filter size={19} className="text-[#637d99]" /></div>
      <div className="divide-y divide-[#dbe5ee] px-4 sm:px-6">
        {visibleTickets.length ? visibleTickets.map((ticket) => <Link key={ticket.id} to={`/tickets/${ticket.id}`} className="grid gap-3 py-5 transition hover:bg-[#f7faff] lg:grid-cols-[92px_minmax(0,1fr)_auto_auto] lg:items-center"><span className="font-mono text-sm font-bold text-[#637d99]">RH-{String(ticket.id).padStart(4, '0')}</span><div><p className="break-words font-bold text-[#172c44]">{ticket.title}</p><p className="mt-1 text-sm text-[#7189a2]">{ticket.createdBy.name} · {pretty(ticket.category)}</p></div><Badge value={ticket.status} type="status" /><Badge value={ticket.priority} type="priority" /></Link>) : <div className="py-16 text-center"><p className="break-words font-bold text-[#172c44]">No matching tickets</p><p className="mt-2 text-sm text-[#7189a2]">Try changing your filters, or create a new ticket.</p></div>}
      </div>
    </article>
  </section>;
}

function Select({ value, onChange, options, label }: { value: string; onChange: (value: string) => void; options: string[]; label: string }) {
  return <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} className="h-13 w-full rounded-xl border border-[#d5e0ea] bg-white px-4 text-base text-[#29415a] outline-none focus:border-[#ee7b5b]"><option value="">{label}</option>{options.filter(Boolean).map((option) => <option key={option} value={option}>{pretty(option)}</option>)}</select>;
}

