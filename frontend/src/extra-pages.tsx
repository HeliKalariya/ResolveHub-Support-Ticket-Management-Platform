import { useEffect, useState } from 'react';
import { CircleAlert, CircleCheck, Clock3, FileText, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import useAuth from './hooks/useAuth';
import { getAll, getAssigned, getMy } from './services/ticketService';
import { stats as getStats } from './services/dashboardService';
import type { Stats, Ticket } from './types';
import { Badge, Loading, pretty } from './components/common';

const metricConfig = [
  { key: 'openTickets', label: 'Open now', note: 'Across all customers', icon: CircleAlert, iconClass: 'bg-[#fff0eb] text-[#db5437]', cardClass: '' },
  { key: 'inProgressTickets', label: 'In progress', note: 'Being actively handled', icon: Clock3, iconClass: 'bg-[#fff5d8] text-[#aa7800]', cardClass: 'border-[#f6cabc]' },
  { key: 'resolvedTickets', label: 'Resolved', note: 'Closed this month', icon: CircleCheck, iconClass: 'bg-[#e7f6f0] text-[#16866f]', cardClass: '' },
  { key: 'totalTickets', label: 'Total tickets', note: 'In your workspace', icon: FileText, iconClass: 'bg-[#e9f0f8] text-[#496987]', cardClass: '' },
] as const;

export function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<Stats | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const ticketRequest = user?.role === 'ADMIN'
      ? getAll()
      : user?.role === 'SUPPORT'
        ? getAssigned()
        : user?.role === 'USER'
          ? getMy()
          : Promise.resolve([] as Ticket[]);

    Promise.all([getStats(), ticketRequest])
      .then(([statResult, ticketResult]) => {
        setData(statResult);
        setTickets(ticketResult.slice(0, 4));
      })
      .finally(() => setLoading(false));
  }, [user?.role]);

  if (loading) return <Loading />;
  const firstName = user?.name.split(' ')[0]?.toUpperCase() || 'THERE';
  const isSupport = user?.role === 'SUPPORT';
  const isUser = user?.role === 'USER';
  const total = data?.totalTickets || 0;
  const values: Record<string, number> = {
    openTickets: data?.openTickets || 0,
    inProgressTickets: data?.inProgressTickets || 0,
    resolvedTickets: data?.resolvedTickets || 0,
    totalTickets: total,
  };
  const pulse = [
    ['OPEN', data?.openTickets || 0, 'bg-[#e65b43]'],
    ['IN PROGRESS', data?.inProgressTickets || 0, 'bg-[#d5a51a]'],
    ['RESOLVED', data?.resolvedTickets || 0, 'bg-[#42a08a]'],
  ];

  return <section className="mx-auto max-w-[1500px]">
    <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <p className="mb-3 text-xs font-bold tracking-wide text-[#ee7b5b]">GOOD MORNING, {firstName}</p>
        <h1 className="text-3xl font-bold tracking-tight text-[#172c44] sm:text-4xl">Keep the queue moving.</h1>
        <p className="mt-2 text-base text-[#68819c]">{isSupport ? 'A clear view of the work waiting for your response.' : isUser ? 'Track your questions and see what needs your attention.' : 'A quick read on the health of your support operation.'}</p>
      </div>
      <Link to="/tickets/create" className="inline-flex w-fit items-center gap-2 rounded-xl bg-[#ee7b5b] px-5 py-3 font-bold text-white shadow-[0_6px_13px_rgba(238,123,91,0.25)] transition hover:bg-[#dc6d50]"><Plus size={19} />New ticket</Link>
    </div>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {metricConfig.map(({ key, label, note, icon: Icon, iconClass, cardClass }) => <article key={key} className={`rounded-2xl border border-[#d5e0ea] bg-white p-5 ${cardClass}`}><span className={`grid h-11 w-11 place-items-center rounded-xl ${iconClass}`}><Icon size={21} /></span><p className="mt-6 font-mono text-4xl font-medium tracking-[-0.1em] text-[#172c44]">{String(values[key]).padStart(2, '0')}</p><h2 className="mt-2 font-extrabold text-[#172c44]">{label}</h2><p className="mt-1 text-sm text-[#7088a3]">{note}</p></article>)}
    </div>
    <div className="mt-7 grid gap-6 xl:grid-cols-[1.45fr_1fr]">
      <article className="rounded-2xl border border-[#d5e0ea] bg-white p-6">
        <div className="mb-5 flex items-center justify-between"><div><h2 className="text-xl font-bold">Recent tickets</h2><p className="mt-1 text-sm text-[#7088a3]">The latest movement in your queue</p></div><Link to={isSupport ? '/tickets/assigned' : isUser ? '/tickets' : '/admin/tickets'} className="text-sm font-bold text-[#ee7b5b]">View all</Link></div>
        <div className="divide-y divide-[#dbe5ee]">{tickets.length ? tickets.map(ticket => <Link key={ticket.id} to={`/tickets/${ticket.id}`} className="grid gap-3 py-4 transition hover:bg-slate-50 md:grid-cols-[90px_1fr_auto_auto] md:items-center"><span className="font-mono text-sm font-bold text-[#637d99]">RH-{String(ticket.id).padStart(4, '0')}</span><div><p className="font-bold text-[#172c44]">{ticket.title}</p><p className="mt-1 text-sm text-[#7189a2]">{ticket.createdBy.name} · {pretty(ticket.category)}</p></div><Badge value={ticket.status} type="status"/><Badge value={ticket.priority} type="priority"/></Link>) : <div className="py-12 text-center text-sm text-[#7189a2]">No tickets have been assigned yet.</div>}</div>
      </article>
      <article className="rounded-2xl border border-[#d5e0ea] bg-white p-6"><h2 className="text-xl font-bold">Queue pulse</h2><p className="mt-1 text-sm text-[#7088a3]">Status distribution at a glance</p><div className="mt-7 space-y-6">{pulse.map(([label, count, color]) => <div key={String(label)}><div className="mb-2 flex justify-between text-sm font-bold"><span>{label}</span><span className="font-mono text-[#637d99]">{String(count).padStart(2, '0')}</span></div><div className="h-2.5 overflow-hidden rounded-full bg-[#e8eef4]"><div className={`h-full rounded-full ${color}`} style={{ width: `${total ? Math.max((Number(count) / total) * 100, 4) : 0}%` }} /></div></div>)}</div></article>
    </div>
  </section>;
}


