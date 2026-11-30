const { flights } = require('../flight_schedules/schedules');

function findFlights({ origin, destination, date, cabin }) {
  return flights.filter(f => {
    if (origin && f.origin !== origin.toUpperCase()) return false;
    if (destination && f.destination !== destination.toUpperCase()) return false;
    if (date && f.date !== date) return false;
    if (cabin && f.cabin.toLowerCase() !== cabin.toLowerCase()) return false;
    return true;
  });
}

module.exports = { findFlights };
