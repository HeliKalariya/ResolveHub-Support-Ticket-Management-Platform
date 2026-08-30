import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, Filter, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { message } from '../../services/api';
import { assign, getAll, updateStatus } from '../../services/ticketService';
import { supportUsers } from '../../services/userService';
import type { Category, Priority, Status, Ticket, User } from '../../types';
import { Badge, Loading, pretty } from '../common';

const statuses: Status[] = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
const priorities: Priority[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const categories: Category[] = ['TECHNICAL_ISSUE', 'ACCOUNT_ISSUE', 'BILLING', 'BUG_REPORT', 'FEATURE_REQUEST', 'OTHER'];

function SelectFilter({ value, onChange, label, options }: { value: string; onChange: (value: string) => void; label: string; options: readonly string[] }) {
  return <div className="relative"><select value={value} onChange={(event) => onChange(event.target.value)} className="h-[51px] w-full appearance-none rounded-xl border border-[#d4e0ea] bg-white px-4 pr-10 text-sm font-medium text-[#29415a] outline-none transition focus:border-[#ee7b5b] sm:min-w-[150px]"><option value="">{label}</option>{options.map((option) => <option key={option} value={option}>{pretty(option)}</option>)}</select><ChevronDown className="pointer-events-none absolute right-3 top-4 text-[#58728d]" size={17} /></div>;
}

export function AdminTickets() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [agents, setAgents] = useState<User[]>([]);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState<number | null>(null);

  const load = () => {
    setLoading(true);
    Promise.all([getAll(), supportUsers()])
      .then(([ticketData, agentData]) => { setTickets(ticketData); setAgents(agentData); setError(''); })
      .catch((err) => setError(message(err)))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const filtered = useMemo(() => tickets.filter((ticket) => {
    const text = `${ticket.id} ${ticket.title} ${ticket.createdBy.name} ${ticket.category}`.toLowerCase();
    return (!query || text.includes(query.toLowerCase())) && (!status || ticket.status === status) && (!priority || ticket.priority === priority) && (!category || ticket.category === category);
  }), [tickets, query, status, priority, category]);

  const changeAssignment = async (ticketId: number, agentId: string) => {
    if (!agentId) return;
    setSavingId(ticketId);
    try { await assign(ticketId, Number(agentId)); load(); } catch (err) { setError(message(err)); } finally { setSavingId(null); }
  };
  const changeStatus = async (ticketId: number, nextStatus: Status) => {
    setSavingId(ticketId);
    try { await updateStatus(ticketId, nextStatus); load(); } catch (err) { setError(message(err)); } finally { setSavingId(null); }
  };

  if (loading) return <Loading />;
  return <section className="mx-auto max-w-[1500px]">
    <div className="mb-8"><p className="mb-3 text-xs font-bold tracking-wide text-[#ee7b5b]">ADMINISTRATION</p><h1 className="text-3xl font-bold tracking-tight text-[#172c44] sm:text-4xl">All tickets</h1><p className="mt-2 text-base text-[#68819c]">Every ticket across the workspace, with controls for triage.</p></div>
    <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_176px_176px_194px]">
      <label className="relative"><Search className="absolute left-4 top-[16px] text-[#66809a]" size={20}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search tickets..." className="h-[51px] w-full rounded-xl border border-[#d4e0ea] bg-white pl-11 pr-4 text-sm outline-none transition placeholder:text-[#8aa0b7] focus:border-[#ee7b5b]" /></label>
      <SelectFilter value={status} onChange={setStatus} label="All statuses" options={statuses} />
      <SelectFilter value={priority} onChange={setPriority} label="All priorities" options={priorities} />
      <SelectFilter value={category} onChange={setCategory} label="All categories" options={categories} />
    </div>
    {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</div>}
    <article className="overflow-hidden rounded-2xl border border-[#d5e0ea] bg-white">
      <div className="flex items-center justify-between border-b border-[#dbe5ee] px-4 py-4 sm:px-6"><p className="font-mono text-sm font-medium uppercase tracking-wide text-[#637d99]">{filtered.length} tickets</p><Filter size={20} className="text-[#66809a]" /></div>
      <div className="divide-y divide-[#dbe5ee]">{filtered.map((ticket) => <div key={ticket.id} className="grid items-center gap-3 px-4 py-5 sm:gap-4 sm:px-6 md:grid-cols-2 xl:grid-cols-[90px_minmax(290px,1fr)_118px_110px_155px_175px]">
        <Link to={`/tickets/${ticket.id}`} className="font-mono text-sm font-bold text-[#637d99] hover:text-[#ee7b5b]">RH-{String(ticket.id).padStart(4, '0')}</Link>
        <Link to={`/tickets/${ticket.id}`} className="min-w-0"><p className="break-words font-extrabold text-[#172c44] hover:text-[#ee7b5b] xl:truncate">{ticket.title}</p><p className="mt-1 break-words text-sm text-[#7189a2] xl:truncate">{ticket.createdBy.name} · {pretty(ticket.category)}</p></Link>
        <Badge value={ticket.status} type="status" /><Badge value={ticket.priority} type="priority" />
        <select disabled={savingId === ticket.id} value={ticket.assignedTo?.id || ''} onChange={(event) => changeAssignment(ticket.id, event.target.value)} className="h-12 w-full rounded-xl border border-[#d5e0ea] bg-white px-3 text-sm font-medium text-[#29415a] outline-none focus:border-[#ee7b5b] disabled:opacity-60"><option value="">Unassigned</option>{agents.map((agent) => <option key={agent.id} value={agent.id}>{agent.name}</option>)}</select>
        <select disabled={savingId === ticket.id} value={ticket.status} onChange={(event) => changeStatus(ticket.id, event.target.value as Status)} className="h-12 w-full rounded-xl border border-[#d5e0ea] bg-white px-3 text-sm font-medium text-[#29415a] outline-none focus:border-[#ee7b5b] disabled:opacity-60">{statuses.map((item) => <option key={item} value={item}>{pretty(item)}</option>)}</select>
      </div>)}{!filtered.length && <div className="px-6 py-16 text-center text-sm text-[#7189a2]">No tickets match these filters.</div>}</div>
    </article>
  </section>;
}

