const test = require('node:test');
const assert = require('node:assert/strict');

const { listApparel, getApparelById } = require('../catalog_ui/catalog.service');
const { getAssetForProduct } = require('../asset_models/asset.registry');
const { computeTryOnOverlay } = require('../ar_tryon_overlay/overlay.service');
const { addFromArTryOn, getArCart, checkoutArCart } = require('../checkout_flow/cart.service');

test('VogueLens AR Try-On Storefront Test Suite', async (t) => {

  await t.test('Step 1: Apparel Catalog Filtering & Queries', () => {
    const allOuterwear = listApparel({ category: 'Outerwear' });
    assert.equal(allOuterwear.length, 1);
    assert.equal(allOuterwear[0].name, 'Cyberpunk Trench Coat');

    const sizeSmallItems = listApparel({ size: 'S' });
    assert.ok(sizeSmallItems.length >= 2);

    const goldItems = listApparel({ color: 'Gold' });
    assert.equal(goldItems.length, 1);
    assert.equal(goldItems[0].category, 'Eyewear');
  });

  await t.test('Step 2 & 3: AR Landmark Mapping, Anchoring, and Dynamic Scaling', () => {
    // Test Torso Garment Overlay Projection
    const mockTorsoLandmarks = {
      leftShoulder: { x: 440, y: 300 },
      rightShoulder: { x: 640, y: 300 } // Distance = 200px
    };
    const coatOverlay = computeTryOnOverlay('app_01', mockTorsoLandmarks);
    assert.equal(coatOverlay.transform.anchorType, 'TORSO');
    assert.equal(coatOverlay.transform.scale, 1.0); // 200/200 * 1.0 = 1.0
    assert.equal(coatOverlay.transform.posX, 540); // (440+640)/2
    assert.equal(coatOverlay.transform.rotationDegrees, 0);

    // Test Face Eyewear Overlay Projection
    const mockFaceLandmarks = {
      leftEye: { x: 600, y: 250 },
      rightEye: { x: 660, y: 250 } // Distance = 60px
    };
    const shadesOverlay = computeTryOnOverlay('app_02', mockFaceLandmarks);
    assert.equal(shadesOverlay.transform.anchorType, 'FACE_EYES');
    assert.equal(shadesOverlay.transform.scale, 1.0); // 60/60 * 1.0 = 1.0
    assert.equal(shadesOverlay.transform.posX, 630);
  });

  await t.test('Step 4: AR Try-On to Cart and Seamless Checkout Execution', () => {
    const userId = 'usr_fashionista_01';

    // Shopper tests coat in AR and adds size 'M', color 'Obsidian Black'
    const cart1 = addFromArTryOn(userId, {
      productId: 'app_01',
      size: 'M',
      color: 'Obsidian Black',
      quantity: 1
    });
    assert.equal(cart1.items.length, 1);
    assert.equal(cart1.totalAmount, 220);
    assert.equal(cart1.items[0].source, 'AR_TRYON');

    // Shopper tests shades in AR and adds to same cart
    const cart2 = addFromArTryOn(userId, {
      productId: 'app_02',
      size: 'Standard',
      color: 'Gold/Green',
      quantity: 1
    });
    assert.equal(cart2.items.length, 2);
    assert.equal(cart2.totalAmount, 330); // 220 + 110 = 330

    // Complete Checkout
    const order = checkoutArCart(userId, {
      address: '742 Evergreen Terrace',
      paymentMethod: 'APPLE_PAY'
    });
    assert.ok(order.orderId.startsWith('AR-ORD-'));
    assert.equal(order.totalAmount, 330);
    assert.equal(order.items.length, 2);

    // Verify cart is now empty
    const emptyCart = getArCart(userId);
    assert.equal(emptyCart.items.length, 0);
  });
});
