import type { Priority, Status } from '../types';

export const pretty = (value: string) => value.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());

export function Badge({ value, type }: { value: Status | Priority; type: 'status' | 'priority' }) {
  const color: Record<string, string> = {
    OPEN: 'bg-blue-100 text-blue-700', IN_PROGRESS: 'bg-amber-100 text-amber-700', RESOLVED: 'bg-emerald-100 text-emerald-700', CLOSED: 'bg-slate-200 text-slate-700',
    LOW: 'bg-slate-100 text-slate-700', MEDIUM: 'bg-yellow-100 text-yellow-700', HIGH: 'bg-orange-100 text-orange-700', CRITICAL: 'bg-red-100 text-red-700'
  };
  const marker = type === 'priority' && value !== 'LOW';
  return <span className={`inline-flex shrink-0 items-center self-center whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-bold leading-none tracking-wide ${color[value]}`}>{marker && <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current opacity-75" />}{pretty(value)}</span>;
}

export function Loading() { return <div className="p-8 text-center text-slate-500">Loading…</div>; }