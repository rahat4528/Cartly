const test = require('node:test');
const assert = require('node:assert/strict');
const { searchListings } = require('../search_bar/search');
const { isDateRangeAvailable } = require('../date_calendar/calendar');
const { createBooking } = require('../booking_engine/booking');

test('StayNest Booking Test Suite', () => {
  const ny = searchListings({ location: 'New York', guests: 2 });
  assert.equal(ny.length, 1);

  assert.equal(isDateRangeAvailable('prop_01', '2026-12-10', '2026-12-14'), true);

  const booking = createBooking('guest_1', {
    listingId: 'prop_01',
    checkIn: '2026-12-10',
    checkOut: '2026-12-14',
    guests: 2
  });
  assert.equal(booking.nights, 4);
  assert.equal(booking.totalCost, (4 * 180) + 45);

  // Overlapping date check fails
  assert.equal(isDateRangeAvailable('prop_01', '2026-12-12', '2026-12-15'), false);
  assert.throws(() => createBooking('guest_2', {
    listingId: 'prop_01',
    checkIn: '2026-12-12',
    checkOut: '2026-12-15',
    guests: 1
  }), /Selected dates conflict/);
});
