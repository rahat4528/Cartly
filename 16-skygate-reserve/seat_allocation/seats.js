const { getFlight } = require('../flight_schedules/schedules');

function lockSeatAtomically(flightId, seatNumber) {
  const flight = getFlight(flightId);
  if (!flight) throw new Error('Flight not found');
  if (flight.bookedSeats.has(seatNumber)) {
    throw new Error(`Seat ${seatNumber} is already booked`);
  }
  flight.bookedSeats.add(seatNumber);
  return true;
}

function releaseSeat(flightId, seatNumber) {
  const flight = getFlight(flightId);
  if (flight) flight.bookedSeats.delete(seatNumber);
}

module.exports = { lockSeatAtomically, releaseSeat };
