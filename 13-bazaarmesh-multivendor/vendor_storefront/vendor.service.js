const { users, ROLES } = require('../auth_roles/auth.service');

const vendorProfiles = new Map();

function getOrCreateProfile(vendorId) {
  if (!vendorProfiles.has(vendorId)) {
    const user = users.find(u => u.id === vendorId);
    vendorProfiles.set(vendorId, {
      vendorId,
      storeName: user ? user.storefrontName : 'Vendor Store',
      description: 'Official multi-vendor partner store.',
      bannerUrl: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc',
      commissionRate: 0.10, // 10% platform commission
      totalGrossSales: 0,
      totalCommissionsPaid: 0,
      netPayoutBalance: 0,
      createdAt: new Date().toISOString()
    });
  }
  return vendorProfiles.get(vendorId);
}

function updateStorefront(vendorId, { storeName, description, bannerUrl }) {
  const profile = getOrCreateProfile(vendorId);
  if (storeName) profile.storeName = storeName;
  if (description) profile.description = description;
  if (bannerUrl) profile.bannerUrl = bannerUrl;
  return profile;
}

function listActiveStorefronts() {
  const vendors = users.filter(u => u.role === ROLES.VENDOR);
  return vendors.map(v => getOrCreateProfile(v.id));
}

function recordVendorSale(vendorId, grossAmount) {
  const profile = getOrCreateProfile(vendorId);
  const commission = grossAmount * profile.commissionRate;
  const net = grossAmount - commission;

  profile.totalGrossSales += grossAmount;
  profile.totalCommissionsPaid += commission;
  profile.netPayoutBalance += net;

  return { grossAmount, commission, net };
}

module.exports = {
  vendorProfiles,
  getOrCreateProfile,
  updateStorefront,
  listActiveStorefronts,
  recordVendorSale
};
