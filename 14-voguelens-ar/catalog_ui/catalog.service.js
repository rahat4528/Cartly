const apparelCatalog = [
  {
    id: 'app_01',
    name: 'Cyberpunk Trench Coat',
    category: 'Outerwear',
    basePrice: 220,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Obsidian Black', 'Neon Olive'],
    anchorType: 'TORSO',
    arAssetId: 'asset_trench_coat'
  },
  {
    id: 'app_02',
    name: 'Aviator Titanium Polarized Sunglasses',
    category: 'Eyewear',
    basePrice: 110,
    sizes: ['Standard'],
    colors: ['Gold/Green', 'Matte Black'],
    anchorType: 'FACE_EYES',
    arAssetId: 'asset_aviator_shades'
  },
  {
    id: 'app_03',
    name: 'Silk Horizon Oversized Shirt',
    category: 'Tops',
    basePrice: 95,
    sizes: ['XS', 'S', 'M', 'L'],
    colors: ['Midnight Navy', 'Pearl White'],
    anchorType: 'TORSO',
    arAssetId: 'asset_silk_shirt'
  },
  {
    id: 'app_04',
    name: 'Urban Tech Fisherman Beanie',
    category: 'Accessories',
    basePrice: 45,
    sizes: ['OneSize'],
    colors: ['Burnt Orange', 'Charcoal'],
    anchorType: 'HEAD_CROWN',
    arAssetId: 'asset_fisherman_beanie'
  }
];

function listApparel({ category, size, color } = {}) {
  return apparelCatalog.filter(item => {
    if (category && item.category.toLowerCase() !== category.toLowerCase()) return false;
    if (size && !item.sizes.includes(size)) return false;
    if (color && !item.colors.some(c => c.toLowerCase().includes(color.toLowerCase()))) return false;
    return true;
  });
}

function getApparelById(id) {
  return apparelCatalog.find(item => item.id === id);
}

module.exports = {
  apparelCatalog,
  listApparel,
  getApparelById
};
