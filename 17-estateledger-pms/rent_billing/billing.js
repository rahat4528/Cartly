const invoices = [];

function generateInvoice(leaseId, amount, month) {
  const inv = { id: `inv_${Date.now()}`, leaseId, amount, month, status: 'PENDING' };
  invoices.push(inv);
  return inv;
}

function payInvoice(invoiceId) {
  const inv = invoices.find(i => i.id === invoiceId);
  if (!inv) throw new Error('Invoice not found');
  inv.status = 'PAID';
  inv.paidAt = new Date().toISOString();
  return inv;
}

module.exports = { invoices, generateInvoice, payInvoice };
