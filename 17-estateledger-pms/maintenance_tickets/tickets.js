const tickets = [];

function createMaintenanceTicket({ unitId, description, priority = 'MEDIUM' }) {
  const t = { id: `tkt_${Date.now()}`, unitId, description, priority, status: 'OPEN' };
  tickets.push(t);
  return t;
}

function resolveTicket(ticketId) {
  const t = tickets.find(x => x.id === ticketId);
  if (!t) throw new Error('Ticket not found');
  t.status = 'RESOLVED';
  return t;
}

module.exports = { tickets, createMaintenanceTicket, resolveTicket };
