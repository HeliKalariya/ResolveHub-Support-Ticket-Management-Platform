import { useEffect, useState } from 'react';
import { ticketApi } from './api/tickets';

const initialForm = { title: '', description: '', requesterEmail: '', priority: 'MEDIUM' };

export default function App() {
  const [tickets, setTickets] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function loadTickets() {
    try {
      setLoading(true);
      setTickets(await ticketApi.list());
      setError('');
    } catch (err) {
      setError(`Could not load tickets: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadTickets(); }, []);

  function change(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    try {
      setSubmitting(true);
      const created = await ticketApi.create(form);
      setTickets((current) => [created, ...current]);
      setForm(initialForm);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page-shell">
      <header>
        <p className="eyebrow">SUPPORT TICKET MANAGEMENT</p>
        <h1>ResolveHub</h1>
        <p className="intro">Create, prioritize, and track support requests in one place.</p>
      </header>

      {error && <p className="alert" role="alert">{error}</p>}

      <section className="panel">
        <h2>Raise a support ticket</h2>
        <form onSubmit={submit} className="ticket-form">
          <label>Subject<input required minLength="5" name="title" value={form.title} onChange={change} placeholder="Briefly describe the issue" /></label>
          <label>Your email<input required type="email" name="requesterEmail" value={form.requesterEmail} onChange={change} placeholder="you@example.com" /></label>
          <label>Priority<select name="priority" value={form.priority} onChange={change}><option>LOW</option><option>MEDIUM</option><option>HIGH</option><option>URGENT</option></select></label>
          <label className="wide">Description<textarea required minLength="10" name="description" value={form.description} onChange={change} rows="4" placeholder="Include enough detail for the support team to help." /></label>
          <button disabled={submitting}>{submitting ? 'Creating…' : 'Create ticket'}</button>
        </form>
      </section>

      <section className="panel">
        <div className="section-heading"><h2>Recent tickets</h2><button className="secondary" onClick={loadTickets}>Refresh</button></div>
        {loading ? <p>Loading tickets…</p> : tickets.length === 0 ? <p>No tickets yet. Your first ticket will appear here.</p> : (
          <div className="ticket-list">{tickets.map((ticket) => <article className="ticket" key={ticket.id}>
            <div><p className="ticket-id">#{ticket.id}</p><h3>{ticket.title}</h3><p>{ticket.description}</p><small>Raised by {ticket.requesterEmail}</small></div>
            <div className="badges"><span className={`badge ${ticket.priority.toLowerCase()}`}>{ticket.priority}</span><span className="badge status">{ticket.status}</span></div>
          </article>)}</div>
        )}
      </section>
    </main>
  );
}
