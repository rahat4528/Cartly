const test = require('node:test');
const assert = require('node:assert/strict');

const { registerUser, loginUser, ROLES } = require('../auth_roles/auth.service');
const { updateStorefront, getOrCreateProfile, listActiveStorefronts } = require('../vendor_storefront/vendor.service');
const { createProduct, updateProduct, listProducts, getProductById } = require('../catalog_api/catalog.service');
const { addToCart, getCart, executeSplitCheckout, updateSubOrderStatus, getVendorSubOrders, ORDER_STATUS } = require('../split_checkout/checkout.service');

test('BazaarMesh Multi-Vendor Test Suite', async (t) => {

  let vendorA, vendorB, buyerUser, adminUser;
  let prodA, prodB1, prodB2;

  await t.test('Step 1: Role-Based Authentication & User Onboarding', () => {
    // Register Vendor A
    vendorA = registerUser({
      name: 'Alice Electronics',
      email: 'alice@vendor.com',
      password: 'password123',
      role: ROLES.VENDOR,
      storefrontName: 'Alice Tech Haven'
    });
    assert.equal(vendorA.role, ROLES.VENDOR);
    assert.equal(vendorA.storefrontName, 'Alice Tech Haven');

    // Register Vendor B
    vendorB = registerUser({
      name: 'Bob Apparel',
      email: 'bob@vendor.com',
      password: 'password123',
      role: ROLES.VENDOR,
      storefrontName: 'Bob Urban Threads'
    });
    assert.equal(vendorB.role, ROLES.VENDOR);

    // Register Buyer
    buyerUser = registerUser({
      name: 'Charlie Customer',
      email: 'charlie@buyer.com',
      password: 'password123',
      role: ROLES.BUYER
    });
    assert.equal(buyerUser.role, ROLES.BUYER);

    // Register Admin
    adminUser = registerUser({
      name: 'Super Admin',
      email: 'admin@bazaarmesh.com',
      password: 'adminpassword',
      role: ROLES.ADMIN
    });
    assert.equal(adminUser.role, ROLES.ADMIN);

    // Login verification
    const login = loginUser({ email: 'alice@vendor.com', password: 'password123' });
    assert.ok(login.token);
    assert.equal(login.user.email, 'alice@vendor.com');
  });

  await t.test('Step 2: Seller Storefronts & Isolated Product Catalog CRUD', () => {
    // Vendor A creates product
    prodA = createProduct(vendorA.id, {
      title: 'Wireless Noise Canceling Headphones',
      description: 'Studio quality ANC headphones',
      category: 'Electronics',
      price: 200,
      stock: 15,
      sku: 'ALICE-HP-01'
    });
    assert.equal(prodA.vendorId, vendorA.id);
    assert.equal(prodA.stock, 15);

    // Vendor B creates 2 products
    prodB1 = createProduct(vendorB.id, {
      title: 'Vintage Leather Jacket',
      description: 'Genuine cowhide leather jacket',
      category: 'Fashion',
      price: 150,
      stock: 10,
      sku: 'BOB-LJ-01'
    });
    prodB2 = createProduct(vendorB.id, {
      title: 'Graphic Oversized Tee',
      description: '100% organic cotton',
      category: 'Fashion',
      price: 40,
      stock: 50,
      sku: 'BOB-TEE-02'
    });

    // Verify Vendor A can update their own product
    const updated = updateProduct(vendorA.id, prodA.id, { price: 180, stock: 12 });
    assert.equal(updated.price, 180);
    assert.equal(updated.stock, 12);

    // Verify Vendor Isolation: Vendor B CANNOT modify Vendor A's product
    assert.throws(() => {
      updateProduct(vendorB.id, prodA.id, { price: 50 });
    }, /Forbidden: You can only manage your own storefront inventory/);

    // Test Storefront Profile customisation
    const profile = updateStorefront(vendorA.id, {
      description: 'Premium curated electronic gadgets with 2-year warranty.'
    });
    assert.equal(profile.description, 'Premium curated electronic gadgets with 2-year warranty.');

    // List storefronts
    const storefronts = listActiveStorefronts();
    assert.ok(storefronts.length >= 2);
  });

  await t.test('Step 3: Unified Multi-Vendor Cart Aggregation & Order Partitioning', () => {
    // Buyer adds items from both Vendor A and Vendor B into single unified cart
    addToCart(buyerUser.id, prodA.id, 1);    // 1x $180 (Vendor A)
    addToCart(buyerUser.id, prodB1.id, 1);   // 1x $150 (Vendor B)
    addToCart(buyerUser.id, prodB2.id, 2);   // 2x $40 = $80 (Vendor B)

    const cart = getCart(buyerUser.id);
    assert.equal(cart.items.length, 3);
    // Total should be: 180 + 150 + 80 = 410
    assert.equal(cart.totalAmount, 410);

    // Execute split checkout
    const checkoutResult = executeSplitCheckout(buyerUser.id, {
      shippingAddress: '123 Commerce Blvd, Metro City',
      paymentMethod: 'CREDIT_CARD'
    });

    const { masterOrder, subOrders } = checkoutResult;
    assert.ok(masterOrder.id.startsWith('ORD-'));
    assert.equal(masterOrder.totalAmount, 410);
    // There should be exactly 2 sub-orders: one for Vendor A and one for Vendor B
    assert.equal(subOrders.length, 2);

    // Check Vendor A's sub-order: Subtotal $180, 10% platform commission ($18), Net payout $162
    const subOrderA = subOrders.find(s => s.vendorId === vendorA.id);
    assert.ok(subOrderA);
    assert.equal(subOrderA.grossSubtotal, 180);
    assert.equal(subOrderA.platformCommission, 18);
    assert.equal(subOrderA.vendorNetPayout, 162);
    assert.equal(subOrderA.items.length, 1);

    // Check Vendor B's sub-order: Subtotal $230 (150 + 80), 10% commission ($23), Net payout $207
    const subOrderB = subOrders.find(s => s.vendorId === vendorB.id);
    assert.ok(subOrderB);
    assert.equal(subOrderB.grossSubtotal, 230);
    assert.equal(subOrderB.platformCommission, 23);
    assert.equal(subOrderB.vendorNetPayout, 207);
    assert.equal(subOrderB.items.length, 2);

    // Verify stock decreased in inventory
    const checkedProdA = getProductById(prodA.id);
    assert.equal(checkedProdA.stock, 11); // was 12 - 1 = 11

    // Verify cart is cleared after checkout
    const clearedCart = getCart(buyerUser.id);
    assert.equal(clearedCart.items.length, 0);
  });

  await t.test('Step 4: Fulfillment Workflows & Vendor Payout Ledger', () => {
    const vendorASubOrders = getVendorSubOrders(vendorA.id);
    assert.equal(vendorASubOrders.length, 1);
    const subOrderA = vendorASubOrders[0];
    assert.equal(subOrderA.status, ORDER_STATUS.PENDING);

    // Vendor A fulfills their order: PENDING -> SHIPPED
    const updatedSubOrder = updateSubOrderStatus(vendorA.id, subOrderA.id, ORDER_STATUS.SHIPPED);
    assert.equal(updatedSubOrder.status, ORDER_STATUS.SHIPPED);

    // Vendor B cannot touch Vendor A's fulfillment status
    assert.throws(() => {
      updateSubOrderStatus(vendorB.id, subOrderA.id, ORDER_STATUS.DELIVERED);
    }, /Forbidden: You can only update fulfillment for your own sub-orders/);

    // Verify vendor payout and commission balances
    const profileA = getOrCreateProfile(vendorA.id);
    assert.equal(profileA.totalGrossSales, 180);
    assert.equal(profileA.totalCommissionsPaid, 18);
    assert.equal(profileA.netPayoutBalance, 162);

    const profileB = getOrCreateProfile(vendorB.id);
    assert.equal(profileB.totalGrossSales, 230);
    assert.equal(profileB.totalCommissionsPaid, 23);
    assert.equal(profileB.netPayoutBalance, 207);
  });
});
