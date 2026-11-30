const listings = [
  { id: 'prop_01', title: 'Modern Loft in Downtown', location: 'New York', maxGuests: 4, nightlyRate: 180, cleaningFee: 45, amenities: ['WiFi', 'Kitchen', 'AC'] },
  { id: 'prop_02', title: 'Oceanfront Bamboo Villa', location: 'Bali', maxGuests: 6, nightlyRate: 240, cleaningFee: 60, amenities: ['Pool', 'WiFi', 'Ocean View'] }
];

function getListingById(id) {
  return listings.find(l => l.id === id);
}

module.exports = { listings, getListingById };
