const { getListingById } = require('../property_listings/listings');
const { reserveDates } = require('../date_calendar/calendar');

const reservations = [];

function createBooking(guestId, { listingId, checkIn, checkOut, guests }) {
  const listing = getListingById(listingId);
  if (!listing) throw new Error('Property listing not found');
  if (guests > listing.maxGuests) throw new Error('Guest count exceeds property capacity');

  reserveDates(listingId, checkIn, checkOut);

  const nights = Math.round((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24));
  const totalCost = (nights * listing.nightlyRate) + listing.cleaningFee;

  const booking = {
    id: `res_${Date.now()}`,
    guestId,
    listingId,
    checkIn,
    checkOut,
    nights,
    totalCost,
    status: 'CONFIRMED'
  };
  reservations.push(booking);
  return booking;
}

module.exports = { reservations, createBooking };
