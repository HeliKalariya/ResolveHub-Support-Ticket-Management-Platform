const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.message ?? 'Something went wrong. Please try again.');
  }

  return response.status === 204 ? null : response.json();
}

export const ticketApi = {
  list: () => request('/tickets'),
  create: (ticket) => request('/tickets', { method: 'POST', body: JSON.stringify(ticket) }),
  update: (id, ticket) => request(`/tickets/${id}`, { method: 'PATCH', body: JSON.stringify(ticket) }),
};
