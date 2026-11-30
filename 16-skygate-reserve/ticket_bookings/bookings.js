const crypto = require('crypto');
const { getFlight } = require('../flight_schedules/schedules');
const { lockSeatAtomically, releaseSeat } = require('../seat_allocation/seats');

const tickets = [];

function issueTicket({ flightId, passengerName, seatNumber }) {
  const flight = getFlight(flightId);
  if (!flight) throw new Error('Flight not found');

  lockSeatAtomically(flightId, seatNumber);
  const pnr = crypto.randomBytes(3).toString('hex').toUpperCase();

  const ticket = {
    pnr,
    flightId,
    airline: flight.airline,
    route: `${flight.origin}->${flight.destination}`,
    passengerName,
    seatNumber,
    price: flight.price,
    status: 'ISSUED'
  };
  tickets.push(ticket);
  return ticket;
}

function cancelTicket(pnr) {
  const t = tickets.find(x => x.pnr === pnr);
  if (!t) throw new Error('Ticket not found');
  t.status = 'CANCELLED';
  releaseSeat(t.flightId, t.seatNumber);
  return t;
}

module.exports = { tickets, issueTicket, cancelTicket };
