const { units } = require('../property_units/units');
const leases = [];

function assignLease({ unitId, tenantName, startDate, endDate }) {
  const unit = units.find(u => u.id === unitId);
  if (!unit) throw new Error('Unit not found');
  if (unit.occupied) throw new Error('Unit is already occupied');

  unit.occupied = true;
  const lease = {
    id: `lse_${Date.now()}`,
    unitId,
    tenantName,
    monthlyRent: unit.rent,
    startDate,
    endDate,
    active: true
  };
  leases.push(lease);
  return lease;
}

module.exports = { leases, assignLease };
