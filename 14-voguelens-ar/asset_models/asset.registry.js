const assetRegistry = {
  asset_trench_coat: {
    id: 'asset_trench_coat',
    name: 'Trench Coat AR Asset',
    type: '3D_GLTF',
    anchorType: 'TORSO',
    defaultScale: 1.0,
    modelUrl: '/assets/models/trench_coat.glb',
    anchorOffsets: { x: 0, y: -0.15, z: 0 },
    aspectRatio: 1.35
  },
  asset_aviator_shades: {
    id: 'asset_aviator_shades',
    name: 'Aviator Shades AR Asset',
    type: '2D_OVERLAY',
    anchorType: 'FACE_EYES',
    defaultScale: 1.0,
    textureUrl: '/assets/textures/aviators.png',
    anchorOffsets: { x: 0, y: 0, z: 0 },
    aspectRatio: 2.8
  },
  asset_silk_shirt: {
    id: 'asset_silk_shirt',
    name: 'Silk Shirt AR Asset',
    type: '2D_OVERLAY',
    anchorType: 'TORSO',
    defaultScale: 1.0,
    textureUrl: '/assets/textures/silk_shirt.png',
    anchorOffsets: { x: 0, y: -0.1, z: 0 },
    aspectRatio: 1.2
  },
  asset_fisherman_beanie: {
    id: 'asset_fisherman_beanie',
    name: 'Beanie AR Asset',
    type: '3D_GLTF',
    anchorType: 'HEAD_CROWN',
    defaultScale: 1.0,
    modelUrl: '/assets/models/beanie.glb',
    anchorOffsets: { x: 0, y: 0.2, z: 0 },
    aspectRatio: 1.1
  }
};

function getAssetForProduct(arAssetId) {
  return assetRegistry[arAssetId] || null;
}

module.exports = {
  assetRegistry,
  getAssetForProduct
};
