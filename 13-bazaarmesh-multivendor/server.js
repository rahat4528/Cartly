const express = require('express');
const { ROLES, registerUser, loginUser, requireRole } = require('./auth_roles/auth.service');
const { updateStorefront, listActiveStorefronts, getOrCreateProfile } = require('./vendor_storefront/vendor.service');
const { createProduct, updateProduct, listProducts, getProductById } = require('./catalog_api/catalog.service');
const { addToCart, getCart, executeSplitCheckout, updateSubOrderStatus, getVendorSubOrders, getBuyerOrders } = require('./split_checkout/checkout.service');

const app = express();
app.use(express.json());

// --- 1. Auth & Roles Endpoints ---
app.post('/api/auth/register', (req, res) => {
  try {
    const user = registerUser(req.body);
    res.status(201).json({ success: true, user });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/auth/login', (req, res) => {
  try {
    const session = loginUser(req.body);
    res.json({ success: true, ...session });
  } catch (err) {
    res.status(401).json({ error: err.message });
  }
});

app.get('/api/auth/me', requireRole(), (req, res) => {
  res.json({ user: req.user });
});

// --- 2. Vendor Storefront Endpoints ---
app.get('/api/vendors', (req, res) => {
  res.json({ vendors: listActiveStorefronts() });
});

app.put('/api/vendors/profile', requireRole(ROLES.VENDOR), (req, res) => {
  try {
    const updated = updateStorefront(req.user.id, req.body);
    res.json({ success: true, profile: updated });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/vendors/dashboard', requireRole(ROLES.VENDOR), (req, res) => {
  const profile = getOrCreateProfile(req.user.id);
  const myOrders = getVendorSubOrders(req.user.id);
  res.json({ profile, orders: myOrders });
});

// --- 3. Catalog API Endpoints ---
app.get('/api/catalog/products', (req, res) => {
  const products = listProducts(req.query);
  res.json({ products });
});

app.get('/api/catalog/products/:id', (req, res) => {
  const product = getProductById(req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json({ product });
});

app.post('/api/catalog/products', requireRole(ROLES.VENDOR), (req, res) => {
  try {
    const product = createProduct(req.user.id, req.body);
    res.status(201).json({ success: true, product });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/catalog/products/:id', requireRole(ROLES.VENDOR), (req, res) => {
  try {
    const updated = updateProduct(req.user.id, req.params.id, req.body);
    res.json({ success: true, product: updated });
  } catch (err) {
    res.status(err.message.includes('Forbidden') ? 403 : 400).json({ error: err.message });
  }
});

// --- 4. Multi-Vendor Cart & Split Checkout Endpoints ---
app.get('/api/checkout/cart', requireRole(ROLES.BUYER, ROLES.ADMIN), (req, res) => {
  res.json(getCart(req.user.id));
});

app.post('/api/checkout/cart/add', requireRole(ROLES.BUYER, ROLES.ADMIN), (req, res) => {
  try {
    const { productId, quantity } = req.body;
    const cart = addToCart(req.user.id, productId, quantity);
    res.json({ success: true, cart });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/checkout/split-order', requireRole(ROLES.BUYER, ROLES.ADMIN), (req, res) => {
  try {
    const result = executeSplitCheckout(req.user.id, req.body);
    res.status(201).json({ success: true, ...result });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/checkout/buyer-orders', requireRole(ROLES.BUYER, ROLES.ADMIN), (req, res) => {
  res.json({ orders: getBuyerOrders(req.user.id) });
});

app.patch('/api/checkout/sub-orders/:id/status', requireRole(ROLES.VENDOR), (req, res) => {
  try {
    const subOrder = updateSubOrderStatus(req.user.id, req.params.id, req.body.status);
    res.json({ success: true, subOrder });
  } catch (err) {
    res.status(err.message.includes('Forbidden') ? 403 : 400).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 4067;
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`BazaarMesh Hub running on port ${PORT}`);
  });
}

module.exports = app;
