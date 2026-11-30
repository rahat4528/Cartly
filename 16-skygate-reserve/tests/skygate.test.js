const test = require('node:test');
const assert = require('node:assert/strict');
const { findFlights } = require('../route_search/search');
const { issueTicket, cancelTicket } = require('../ticket_bookings/bookings');

test('SkyGate Reserve Flight Engine Test Suite', () => {
  const matches = findFlights({ origin: 'DAC', destination: 'DXB', cabin: 'Business' });
  assert.equal(matches.length, 1);

  const ticket = issueTicket({ flightId: 'fl_101', passengerName: 'Rahat', seatNumber: '2A' });
  assert.equal(ticket.status, 'ISSUED');
  assert.equal(ticket.pnr.length, 6);

  // Double-booking prevention
  assert.throws(() => issueTicket({ flightId: 'fl_101', passengerName: 'Bob', seatNumber: '2A' }), /already booked/);

  // Cancellation releases seat
  const cancelled = cancelTicket(ticket.pnr);
  assert.equal(cancelled.status, 'CANCELLED');

  const rebooked = issueTicket({ flightId: 'fl_101', passengerName: 'Bob', seatNumber: '2A' });
  assert.equal(rebooked.status, 'ISSUED');
});
