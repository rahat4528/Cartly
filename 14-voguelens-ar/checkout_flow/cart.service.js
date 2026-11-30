const { getApparelById } = require('../catalog_ui/catalog.service');

const userCarts = new Map();
const userOrders = [];

function addFromArTryOn(userId, { productId, size, color, quantity = 1 }) {
  const product = getApparelById(productId);
  if (!product) throw new Error(`Product ${productId} not found`);

  if (!product.sizes.includes(size)) {
    throw new Error(`Invalid size "${size}". Available: ${product.sizes.join(', ')}`);
  }
  if (!product.colors.includes(color)) {
    throw new Error(`Invalid color "${color}". Available: ${product.colors.join(', ')}`);
  }

  const items = userCarts.get(userId) || [];
  const existing = items.find(i => i.productId === productId && i.size === size && i.color === color);
  if (existing) {
    existing.quantity += quantity;
    existing.subtotal = existing.quantity * product.basePrice;
  } else {
    items.push({
      productId,
      name: product.name,
      size,
      color,
      unitPrice: product.basePrice,
      quantity,
      subtotal: product.basePrice * quantity,
      source: 'AR_TRYON'
    });
  }

  userCarts.set(userId, items);
  return getArCart(userId);
}

function getArCart(userId) {
  const items = userCarts.get(userId) || [];
  const totalAmount = items.reduce((sum, item) => sum + item.subtotal, 0);
  return { items, totalAmount };
}

function checkoutArCart(userId, shippingDetails) {
  const cart = getArCart(userId);
  if (!cart.items.length) {
    throw new Error('Cart is empty');
  }

  const order = {
    orderId: `AR-ORD-${Date.now()}`,
    userId,
    items: [...cart.items],
    totalAmount: cart.totalAmount,
    shippingDetails,
    createdAt: new Date().toISOString()
  };

  userOrders.push(order);
  userCarts.delete(userId);
  return order;
}

module.exports = {
  addFromArTryOn,
  getArCart,
  checkoutArCart,
  userOrders
};
