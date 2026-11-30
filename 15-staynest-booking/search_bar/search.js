const { listings } = require('../property_listings/listings');

function searchListings({ location, guests = 1 }) {
  return listings.filter(l => {
    if (location && !l.location.toLowerCase().includes(location.toLowerCase())) return false;
    if (l.maxGuests < guests) return false;
    return true;
  });
}

module.exports = { searchListings };
