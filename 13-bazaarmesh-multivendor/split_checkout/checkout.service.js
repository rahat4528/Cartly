const { getProductById, deductStock } = require('../catalog_api/catalog.service');
const { recordVendorSale } = require('../vendor_storefront/vendor.service');

const carts = new Map(); // buyerId -> [{ productId, quantity }]
const orders = []; // Primary unified orders
const subOrders = []; // Vendor split sub-orders

const ORDER_STATUS = {
  PENDING: 'PENDING',
  PROCESSING: 'PROCESSING',
  SHIPPED: 'SHIPPED',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED'
};

function getCart(buyerId) {
  const items = carts.get(buyerId) || [];
  let total = 0;
  const enriched = items.map(item => {
    const product = getProductById(item.productId);
    const subtotal = product ? product.price * item.quantity : 0;
    total += subtotal;
    return {
      productId: item.productId,
      quantity: item.quantity,
      product,
      subtotal
    };
  });
  return { items: enriched, totalAmount: total };
}

function addToCart(buyerId, productId, quantity = 1) {
  const product = getProductById(productId);
  if (!product) throw new Error('Product not found');
  if (product.stock < quantity) throw new Error('Insufficient product inventory');

  const items = carts.get(buyerId) || [];
  const existing = items.find(i => i.productId === productId);
  if (existing) {
    existing.quantity += quantity;
  } else {
    items.push({ productId, quantity });
  }
  carts.set(buyerId, items);
  return getCart(buyerId);
}

function clearCart(buyerId) {
  carts.delete(buyerId);
}

function executeSplitCheckout(buyerId, { shippingAddress, paymentMethod = 'CARD' }) {
  const cart = getCart(buyerId);
  if (!cart.items.length) {
    throw new Error('Shopping cart is empty');
  }

  // 1. Group items by vendor
  const vendorGroups = new Map();
  for (const item of cart.items) {
    if (!item.product) throw new Error(`Product ${item.productId} is unavailable`);
    const vendorId = item.product.vendorId;
    if (!vendorGroups.has(vendorId)) {
      vendorGroups.set(vendorId, []);
    }
    vendorGroups.get(vendorId).push(item);
  }

  // 2. Validate inventory across all items
  for (const item of cart.items) {
    if (item.product.stock < item.quantity) {
      throw new Error(`Out of stock: ${item.product.title}`);
    }
  }

  // 3. Deduct inventory
  for (const item of cart.items) {
    deductStock(item.productId, item.quantity);
  }

  // 4. Create master unified order
  const masterOrderId = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const masterOrder = {
    id: masterOrderId,
    buyerId,
    totalAmount: cart.totalAmount,
    shippingAddress,
    paymentMethod,
    subOrderIds: [],
    createdAt: new Date().toISOString()
  };

  // 5. Split order by vendor
  let vendorIndex = 1;
  const createdSubOrders = [];

  for (const [vendorId, items] of vendorGroups.entries()) {
    const subtotal = items.reduce((sum, i) => sum + (i.product.price * i.quantity), 0);
    const saleAccounting = recordVendorSale(vendorId, subtotal);

    const subOrderId = `${masterOrderId}-V${vendorIndex++}`;
    const subOrder = {
      id: subOrderId,
      masterOrderId,
      vendorId,
      buyerId,
      items: items.map(i => ({
        productId: i.productId,
        title: i.product.title,
        price: i.product.price,
        quantity: i.quantity,
        subtotal: i.product.price * i.quantity
      })),
      grossSubtotal: subtotal,
      platformCommission: saleAccounting.commission,
      vendorNetPayout: saleAccounting.net,
      status: ORDER_STATUS.PENDING,
      createdAt: new Date().toISOString()
    };

    subOrders.push(subOrder);
    createdSubOrders.push(subOrder);
    masterOrder.subOrderIds.push(subOrderId);
  }

  orders.push(masterOrder);
  clearCart(buyerId);

  return {
    masterOrder,
    subOrders: createdSubOrders
  };
}

function updateSubOrderStatus(vendorId, subOrderId, newStatus) {
  const subOrder = subOrders.find(s => s.id === subOrderId);
  if (!subOrder) throw new Error('Sub-order not found');
  if (subOrder.vendorId !== vendorId) {
    throw new Error('Forbidden: You can only update fulfillment for your own sub-orders');
  }
  if (!Object.values(ORDER_STATUS).includes(newStatus)) {
    throw new Error(`Invalid status: ${newStatus}`);
  }
  subOrder.status = newStatus;
  subOrder.updatedAt = new Date().toISOString();
  return subOrder;
}

function getVendorSubOrders(vendorId) {
  return subOrders.filter(s => s.vendorId === vendorId);
}

function getBuyerOrders(buyerId) {
  return orders
    .filter(o => o.buyerId === buyerId)
    .map(o => ({
      ...o,
      subOrders: subOrders.filter(s => s.masterOrderId === o.id)
    }));
}

module.exports = {
  ORDER_STATUS,
  orders,
  subOrders,
  getCart,
  addToCart,
  clearCart,
  executeSplitCheckout,
  updateSubOrderStatus,
  getVendorSubOrders,
  getBuyerOrders
};
