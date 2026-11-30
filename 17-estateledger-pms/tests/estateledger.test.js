const test = require('node:test');
const assert = require('node:assert/strict');
const { getVacancyStats } = require('../property_units/units');
const { assignLease } = require('../tenant_leases/leases');
const { generateInvoice, payInvoice } = require('../rent_billing/billing');
const { createMaintenanceTicket, resolveTicket } = require('../maintenance_tickets/tickets');

test('EstateLedger PMS Test Suite', () => {
  assert.equal(getVacancyStats().available, 2);

  const lease = assignLease({ unitId: 'unit_101', tenantName: 'John Doe', startDate: '2026-12-01', endDate: '2027-11-30' });
  assert.equal(getVacancyStats().occupied, 1);

  const inv = generateInvoice(lease.id, lease.monthlyRent, '2026-12');
  assert.equal(inv.status, 'PENDING');
  const paid = payInvoice(inv.id);
  assert.equal(paid.status, 'PAID');

  const tkt = createMaintenanceTicket({ unitId: 'unit_101', description: 'Leaking kitchen faucet', priority: 'HIGH' });
  assert.equal(tkt.status, 'OPEN');
  const resolved = resolveTicket(tkt.id);
  assert.equal(resolved.status, 'RESOLVED');
});
