const { getAssetForProduct } = require('../asset_models/asset.registry');
const { getApparelById } = require('../catalog_ui/catalog.service');

/**
 * Computes AR transformation and projection parameters based on detected landmarks.
 * @param {string} productId - Product ID from apparel catalog
 * @param {object} landmarks - Camera pose/face landmarks { leftShoulder, rightShoulder, nose, leftEye, rightEye }
 * @param {object} viewport - { width, height }
 */
function computeTryOnOverlay(productId, landmarks, viewport = { width: 1280, height: 720 }) {
  const product = getApparelById(productId);
  if (!product) throw new Error(`Product ${productId} not found`);

  const asset = getAssetForProduct(product.arAssetId);
  if (!asset) throw new Error(`AR Asset not found for product ${productId}`);

  let overlayTransform = {};

  if (asset.anchorType === 'TORSO') {
    if (!landmarks.leftShoulder || !landmarks.rightShoulder) {
      throw new Error('Torso landmarks missing (leftShoulder, rightShoulder required)');
    }
    const dx = landmarks.rightShoulder.x - landmarks.leftShoulder.x;
    const dy = landmarks.rightShoulder.y - landmarks.leftShoulder.y;
    const shoulderDistance = Math.sqrt(dx * dx + dy * dy);

    // Reference width normalization
    const scaleFactor = (shoulderDistance / 200) * asset.defaultScale;
    const centerX = (landmarks.leftShoulder.x + landmarks.rightShoulder.x) / 2;
    const centerY = (landmarks.leftShoulder.y + landmarks.rightShoulder.y) / 2;
    const angleRadians = Math.atan2(dy, dx);
    const angleDegrees = (angleRadians * 180) / Math.PI;

    overlayTransform = {
      anchorType: 'TORSO',
      posX: centerX + (asset.anchorOffsets.x * viewport.width),
      posY: centerY + (asset.anchorOffsets.y * viewport.height),
      scale: Number(scaleFactor.toFixed(3)),
      rotationDegrees: Number(angleDegrees.toFixed(2)),
      assetUrl: asset.textureUrl || asset.modelUrl,
      opacity: 0.95
    };
  } else if (asset.anchorType === 'FACE_EYES') {
    if (!landmarks.leftEye || !landmarks.rightEye) {
      throw new Error('Facial eye landmarks missing');
    }
    const dx = landmarks.rightEye.x - landmarks.leftEye.x;
    const dy = landmarks.rightEye.y - landmarks.leftEye.y;
    const eyeDistance = Math.sqrt(dx * dx + dy * dy);

    const scaleFactor = (eyeDistance / 60) * asset.defaultScale;
    const centerX = (landmarks.leftEye.x + landmarks.rightEye.x) / 2;
    const centerY = (landmarks.leftEye.y + landmarks.rightEye.y) / 2;
    const angleDegrees = (Math.atan2(dy, dx) * 180) / Math.PI;

    overlayTransform = {
      anchorType: 'FACE_EYES',
      posX: centerX,
      posY: centerY,
      scale: Number(scaleFactor.toFixed(3)),
      rotationDegrees: Number(angleDegrees.toFixed(2)),
      assetUrl: asset.textureUrl || asset.modelUrl,
      opacity: 1.0
    };
  } else if (asset.anchorType === 'HEAD_CROWN') {
    const nose = landmarks.nose || { x: viewport.width / 2, y: viewport.height / 2 };
    overlayTransform = {
      anchorType: 'HEAD_CROWN',
      posX: nose.x,
      posY: nose.y - 120,
      scale: 1.1,
      rotationDegrees: 0,
      assetUrl: asset.textureUrl || asset.modelUrl,
      opacity: 1.0
    };
  }

  return {
    productId,
    productName: product.name,
    assetId: asset.id,
    transform: overlayTransform
  };
}

module.exports = {
  computeTryOnOverlay
};
