const bookedRanges = new Map(); // listingId -> [{ checkIn, checkOut }]

function isDateRangeAvailable(listingId, checkInStr, checkOutStr) {
  const start = new Date(checkInStr).getTime();
  const end = new Date(checkOutStr).getTime();
  if (end <= start) throw new Error('Check-out date must be after check-in date');

  const ranges = bookedRanges.get(listingId) || [];
  for (const r of ranges) {
    const rStart = new Date(r.checkIn).getTime();
    const rEnd = new Date(r.checkOut).getTime();
    if (start < rEnd && end > rStart) {
      return false; // Overlap detected
    }
  }
  return true;
}

function reserveDates(listingId, checkInStr, checkOutStr) {
  if (!isDateRangeAvailable(listingId, checkInStr, checkOutStr)) {
    throw new Error('Selected dates conflict with an existing reservation');
  }
  if (!bookedRanges.has(listingId)) bookedRanges.set(listingId, []);
  bookedRanges.get(listingId).push({ checkIn: checkInStr, checkOut: checkOutStr });
}

module.exports = { isDateRangeAvailable, reserveDates };
