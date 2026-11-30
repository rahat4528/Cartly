const flights = [
  { id: 'fl_101', airline: 'SkyJet', origin: 'DAC', destination: 'DXB', date: '2026-12-20', cabin: 'Business', price: 850, bookedSeats: new Set() },
  { id: 'fl_102', airline: 'AeroGlobal', origin: 'DAC', destination: 'LHR', date: '2026-12-22', cabin: 'Economy', price: 620, bookedSeats: new Set() }
];

function getFlight(flightId) {
  return flights.find(f => f.id === flightId);
}

module.exports = { flights, getFlight };
