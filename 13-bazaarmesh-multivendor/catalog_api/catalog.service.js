const products = [];

function createProduct(vendorId, { title, description, category, price, stock, sku }) {
  if (!title || price === undefined || stock === undefined) {
    throw new Error('Title, price, and stock are required');
  }
  const product = {
    id: `prod_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    vendorId,
    title,
    description: description || '',
    category: category || 'General',
    price: Number(price),
    stock: Number(stock),
    sku: sku || `SKU-${Date.now().toString().slice(-6)}`,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  products.push(product);
  return product;
}

function updateProduct(vendorId, productId, updates) {
  const product = products.find(p => p.id === productId);
  if (!product) {
    throw new Error('Product not found');
  }
  // Vendor isolation check: Vendors can only update their own products
  if (product.vendorId !== vendorId) {
    throw new Error('Forbidden: You can only manage your own storefront inventory');
  }

  if (updates.title !== undefined) product.title = updates.title;
  if (updates.description !== undefined) product.description = updates.description;
  if (updates.category !== undefined) product.category = updates.category;
  if (updates.price !== undefined) product.price = Number(updates.price);
  if (updates.stock !== undefined) product.stock = Number(updates.stock);
  if (updates.isActive !== undefined) product.isActive = Boolean(updates.isActive);
  product.updatedAt = new Date().toISOString();

  return product;
}

function getProductById(productId) {
  return products.find(p => p.id === productId);
}

function listProducts({ category, vendorId, search } = {}) {
  return products.filter(p => {
    if (!p.isActive) return false;
    if (category && p.category.toLowerCase() !== category.toLowerCase()) return false;
    if (vendorId && p.vendorId !== vendorId) return false;
    if (search && !p.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });
}

function deductStock(productId, quantity) {
  const product = getProductById(productId);
  if (!product) throw new Error(`Product ${productId} not found`);
  if (product.stock < quantity) {
    throw new Error(`Insufficient stock for "${product.title}". Requested: ${quantity}, Available: ${product.stock}`);
  }
  product.stock -= quantity;
  return product;
}

module.exports = {
  products,
  createProduct,
  updateProduct,
  getProductById,
  listProducts,
  deductStock
};
