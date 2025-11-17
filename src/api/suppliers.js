// src/api/suppliers.js
const API_BASE = "http://127.0.0.1:5000";
const API_URL = `${API_BASE}/suppliers`;

export async function getSuppliers() {
  const res = await fetch(API_URL);
  if (!res.ok) throw new Error("Failed to fetch suppliers");
  return res.json();
}

export async function addSupplier(supplier) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(supplier),
  });
  if (!res.ok) throw new Error("Failed to create supplier");
  return res.json();
}

export async function updateSupplier(id, supplier) {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(supplier),
  });
  if (!res.ok) throw new Error("Failed to update supplier");
  return res.json();
}

export async function deleteSupplier(id) {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to delete supplier");
  return true;
}
