import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Layout, Protected } from './components/Layout';
import { AdminTickets } from './components/tickets/AdminTickets';
import { AdminUsers } from './components/tickets/AdminUsers';
import { AdminReports } from './components/tickets/AdminReports';
import { MyTickets } from './components/tickets/MyTickets';
import { TicketDetails } from './components/tickets/TicketDetails';
import { CreateTicketPage } from './components/tickets/CreateTicketPage';
import { SupportQueue } from './components/tickets/SupportQueue';
import { OAuthCallback } from './components/OAuthCallback';
import { VerifyEmail } from './components/VerifyEmail';
import { Login } from './pages';
import { Dashboard } from './extra-pages';
import { Profile } from './components/Profile';

function Missing() { return <div className="p-8"><h1 className="text-xl font-bold">Page not found</h1></div>; }

export default function App() {
  return <BrowserRouter><AuthProvider><Routes>
    <Route path="/login" element={<Login />} />
    <Route path="/verify-email" element={<VerifyEmail />} />
    <Route path="/oauth2/callback" element={<OAuthCallback />} />
    <Route element={<Protected />}><Route element={<Layout />}>
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/profile" element={<Profile />} />
      <Route element={<Protected roles={['USER']} />}><Route path="/tickets" element={<MyTickets />} /></Route>
      <Route path="/tickets/create" element={<CreateTicketPage />} />
      <Route path="/tickets/:id" element={<TicketDetails />} />
      <Route element={<Protected roles={['SUPPORT']} />}><Route path="/tickets/assigned" element={<SupportQueue />} /></Route>
      <Route element={<Protected roles={['ADMIN']} />}><Route path="/admin/tickets" element={<AdminTickets />} /><Route path="/admin/users" element={<AdminUsers />} /><Route path="/admin/analytics" element={<AdminReports />} /></Route>
    </Route></Route>
    <Route path="/" element={<Navigate to="/dashboard" replace />} />
    <Route path="*" element={<Missing />} />
  </Routes></AuthProvider></BrowserRouter>;
}

