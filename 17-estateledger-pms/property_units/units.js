const units = [
  { id: 'unit_101', building: 'Emerald Tower', number: '101', rent: 1500, occupied: false },
  { id: 'unit_102', building: 'Emerald Tower', number: '102', rent: 1750, occupied: false }
];

function getVacancyStats() {
  const total = units.length;
  const occupied = units.filter(u => u.occupied).length;
  return { total, occupied, available: total - occupied };
}

module.exports = { units, getVacancyStats };
