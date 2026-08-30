import { useState } from 'react';
import { BarChart3, CircleUserRound, Headphones, LayoutDashboard, ListFilter, LogOut, Menu, Users, X } from 'lucide-react';
import { NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

const navClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${isActive ? 'bg-[#ee7b5b] text-white shadow-sm' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`;

export function Protected({ roles }: { roles?: string[] }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}

export function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const initials = user?.name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase() || 'RH';
  const isAdmin = user?.role === 'ADMIN';
  const isSupport = user?.role === 'SUPPORT';
  const headerTitle = location.pathname === '/dashboard' ? 'Overview'
    : location.pathname === '/admin/tickets' ? 'All tickets'
      : location.pathname === '/admin/users' ? 'People'
        : location.pathname === '/admin/analytics' ? 'Reports'
          : location.pathname === '/profile' ? 'Profile'
            : location.pathname === '/tickets/create' ? 'New ticket'
              : location.pathname === '/tickets/assigned' ? 'Assigned queue'
                : location.pathname.startsWith('/tickets/') ? 'Ticket detail' : 'Tickets';
  const closeMenu = () => setMenuOpen(false);

  return <div className="min-h-screen bg-[#f3f7fb] text-[#172c44] lg:flex">
    {menuOpen && <button aria-label="Close navigation menu" onClick={closeMenu} className="fixed inset-0 z-40 bg-[#102338]/55 lg:hidden" />}
    <aside className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-[min(19rem,86vw)] shrink-0 flex-col overflow-y-auto bg-[#162d45] px-4 py-5 shadow-2xl transition-transform duration-200 lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:w-[306px] lg:translate-x-0 lg:px-5 lg:py-6 lg:shadow-none ${menuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="mb-8 flex items-center justify-between gap-3 px-3 lg:mb-10">
        <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#ee7b5b] text-xl font-black text-white">ϟ</span><span className="text-xl font-extrabold tracking-tight text-white">Resolve<span className="text-[#ee7b5b]">Hub</span></span></div>
        <button type="button" aria-label="Close navigation" onClick={closeMenu} className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 hover:text-white lg:hidden"><X size={20} /></button>
      </div>
      <p className="mb-3 px-4 text-[10px] font-bold tracking-[0.18em] text-slate-500">WORKSPACE</p>
      <nav className="space-y-1">
        <NavLink to="/dashboard" onClick={closeMenu} className={navClass}><LayoutDashboard size={19} />Overview</NavLink>
        {isSupport
          ? <NavLink to="/tickets/assigned" onClick={closeMenu} className={navClass}><Headphones size={19} />Assigned queue</NavLink>
          : <NavLink to={isAdmin ? '/admin/tickets' : '/tickets'} onClick={closeMenu} className={navClass}><ListFilter size={19} />{isAdmin ? 'All tickets' : 'My tickets'}</NavLink>}
      </nav>
      {isAdmin && <>
        <p className="mb-3 mt-8 px-4 text-[10px] font-bold tracking-[0.18em] text-slate-500 lg:mt-12">ADMINISTRATION</p>
        <nav className="space-y-1"><NavLink to="/admin/users" onClick={closeMenu} className={navClass}><Users size={19} />People</NavLink><NavLink to="/admin/analytics" onClick={closeMenu} className={navClass}><BarChart3 size={19} />Reports</NavLink></nav>
      </>}
      <div className="mt-auto border-t border-slate-700/70 pt-5">
        <nav className="space-y-1"><NavLink to="/profile" onClick={closeMenu} className={navClass}><CircleUserRound size={19} />Profile</NavLink></nav>
        <button onClick={logout} className="mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-white"><LogOut size={18} />Sign out</button>
      </div>
    </aside>
    <main className="min-w-0 flex-1">
      <header className="flex min-h-[68px] items-center justify-between gap-3 border-b border-[#d6e1eb] bg-[#f7faff] px-4 py-3 sm:min-h-[78px] sm:px-6 lg:h-[86px] lg:px-9 lg:py-0">
        <div className="flex min-w-0 items-center gap-3"><button type="button" aria-label="Open navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)} className="rounded-lg p-2 text-[#29415a] hover:bg-[#deecf8] lg:hidden"><Menu size={22} /></button><p className="truncate text-sm font-bold text-[#627b97] sm:text-base">{headerTitle}</p></div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3"><div className="grid h-9 w-9 place-items-center rounded-full bg-[#deecf8] text-xs font-extrabold">{initials}</div><span className="hidden max-w-48 truncate text-sm font-bold sm:block">{user?.name}</span></div>
      </header>
      <div className="p-4 sm:p-6 lg:p-9"><Outlet /></div>
    </main>
  </div>;
}