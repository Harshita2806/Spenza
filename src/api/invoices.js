// src/api/invoices.js
const API_BASE = "http://127.0.0.1:5000";
const API_URL = `${API_BASE}/invoices`;

// Get all invoices
export async function getInvoices() {
  const res = await fetch(API_URL);
  if (!res.ok) throw new Error('Failed to fetch invoices');
  return res.json();
}

// Get a single invoice by ID
export async function getInvoice(id) {
  const res = await fetch(`${API_URL}/${id}`);
  if (!res.ok) throw new Error('Failed to fetch invoice');
  return res.json();
}

// Add a new invoice
export async function addInvoice(invoice) {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(invoice)
  });
  if (!res.ok) throw new Error('Failed to add invoice');
  return res.json();
}

// Update an existing invoice
export async function updateInvoice(id, invoice) {
  const res = await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(invoice)
  });
  if (!res.ok) throw new Error('Failed to update invoice');
  return res.json();
}

// Delete an invoice
export async function deleteInvoice(id) {
  const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete invoice');
  return true;
}
