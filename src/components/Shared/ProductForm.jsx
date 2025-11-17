// === FILE: src/components/Shared/ProductForm.jsx ===
import React, { useState, useEffect } from 'react';
import { generateId, calculateItemCostTotal } from './utils';

export default function ProductForm({
  onSubmit,
  suppliers = [],
  onClose,
  defaultSupplier = null,
  initialProduct = null,
  products = []
}) {
  const [form, setForm] = useState(
    initialProduct || {
      id: generateId(),
      name: '',
      description: '',
      category: '',
      quantity: 1,
      unit: 'Pieces',
      sellingPrice: '',
      costPrice: '',
      gst: 18,
      supplierName: defaultSupplier ? defaultSupplier.name : '',
      supplierContact: defaultSupplier ? defaultSupplier.contact : '',
      date: new Date().toISOString().slice(0, 10),
      isPaid: true,
      paidAmount: 0,
    }
  );

  const [error, setError] = useState('');

  // ✅ Load existing product if editing
  useEffect(() => {
    if (initialProduct) setForm(initialProduct);
  }, [initialProduct]);

  // ✅ Handle input updates
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setError('');
  };

  // ✅ Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const itemName = form.name.trim();
    const normalizedItemName = itemName.toLowerCase();
    const categoryName = form.category.trim();
    const normalizedCategoryName = categoryName.toLowerCase();

    // ❌ Prevent duplicate product names only on creation
    if (!initialProduct) {
      const isDuplicate = products.some(
        (p) => p.name.toLowerCase() === normalizedItemName
      );
      if (isDuplicate) {
        setError(
          `A product named '${itemName}' already exists. Please update the existing product's stock instead.`
        );
        return;
      }
    }

    // ✅ Compute cost and payment details
    const totalCost = calculateItemCostTotal(
      form.costPrice,
      form.gst,
      form.quantity
    );
    const paid = form.isPaid
      ? totalCost
      : parseFloat(form.paidAmount) || 0;

    const productData = {
      ...form,
      name: itemName,
      category: categoryName,
      quantity: parseInt(form.quantity) || 0,
      sellingPrice: parseFloat(form.sellingPrice) || 0,
      costPrice: parseFloat(form.costPrice) || 0,
      gst: parseFloat(form.gst) || 0,
      paidAmount: paid,
    };

    onSubmit(productData, !!initialProduct);
    onClose();
  };

  const totalCost = calculateItemCostTotal(
    form.costPrice,
    form.gst,
    form.quantity
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-gray-200">
      {error && (
        <div className="p-3 bg-red-900/40 border border-red-500 rounded-lg text-red-300 font-medium">
          {error}
        </div>
      )}

      {/* Input Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <input
          required
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Item Name"
          className="p-3 bg-gray-700 rounded-lg border border-gray-600"
        />
        <input
          required
          name="category"
          value={form.category}
          onChange={handleChange}
          placeholder="Category"
          className="p-3 bg-gray-700 rounded-lg border border-gray-600"
        />

        <input
          required
          type="number"
          name="quantity"
          min="1"
          value={form.quantity}
          onChange={handleChange}
          placeholder="Quantity"
          className="p-3 bg-gray-700 rounded-lg border border-gray-600"
        />
        <select
          name="unit"
          value={form.unit}
          onChange={handleChange}
          className="p-3 bg-gray-700 rounded-lg border border-gray-600 appearance-none"
        >
          <option>Pieces</option>
          <option>Kgs</option>
          <option>Meters</option>
          <option>Litres</option>
          <option>Dozens (doz)</option>
          <option>Grams (g)</option>
        </select>

        <input
          required
          type="number"
          name="sellingPrice"
          step="0.01"
          value={form.sellingPrice}
          onChange={handleChange}
          placeholder="Selling Price (Excl. GST)"
          className="p-3 bg-gray-700 rounded-lg border border-gray-600"
        />
        <input
          required
          type="number"
          name="costPrice"
          step="0.01"
          value={form.costPrice}
          onChange={handleChange}
          placeholder="Cost Price (Excl. GST)"
          className="p-3 bg-gray-700 rounded-lg border border-gray-600"
        />

        <input
          required
          type="number"
          name="gst"
          step="0.1"
          value={form.gst}
          onChange={handleChange}
          placeholder="GST %"
          className="p-3 bg-gray-700 rounded-lg border border-gray-600"
        />
        <input
          required
          type="date"
          name="date"
          value={form.date}
          onChange={handleChange}
          className="p-3 bg-gray-700 rounded-lg border border-gray-600"
        />

        <input
          required
          name="supplierName"
          value={form.supplierName}
          onChange={handleChange}
          placeholder="Supplier Name"
          disabled={!!defaultSupplier}
          className={`p-3 rounded-lg border border-gray-600 ${
            defaultSupplier ? 'bg-gray-600/50' : 'bg-gray-700'
          }`}
        />
        <input
          required
          name="supplierContact"
          value={form.supplierContact}
          onChange={handleChange}
          placeholder="Supplier Contact"
          disabled={!!defaultSupplier}
          className={`p-3 rounded-lg border border-gray-600 ${
            defaultSupplier ? 'bg-gray-600/50' : 'bg-gray-700'
          }`}
        />
      </div>

      {/* Description */}
      <textarea
        name="description"
        value={form.description}
        onChange={handleChange}
        placeholder="Item Description"
        rows={2}
        className="w-full p-3 bg-gray-700 rounded-lg border border-gray-600"
      />

      {/* Payment */}
      <div className="flex items-center space-x-4 bg-gray-700 p-3 rounded-lg border border-gray-600">
        <label className="flex items-center cursor-pointer">
          <input
            type="checkbox"
            name="isPaid"
            checked={form.isPaid}
            onChange={handleChange}
            className="w-5 h-5 text-cyan-500 bg-gray-600 border-gray-500 rounded focus:ring-cyan-500"
          />
          <span className="ml-3 text-sm">Fully Paid</span>
        </label>
        {!form.isPaid && (
          <div className="flex-1 flex items-center space-x-3">
            <label className="text-sm min-w-max">Amount Paid:</label>
            <input
              type="number"
              name="paidAmount"
              step="0.01"
              value={form.paidAmount}
              onChange={handleChange}
              placeholder="0.00"
              className="p-2 w-full bg-gray-600 rounded-lg border border-gray-500"
            />
          </div>
        )}
      </div>

      {/* Total Cost */}
      <div className="flex justify-between items-center text-lg font-semibold bg-gray-900 p-3 rounded-lg border border-cyan-500/50">
        <span>Total Purchase Cost (incl. GST):</span>
        <span className="text-xl text-green-400">
          ₹{totalCost.toFixed(2)}
        </span>
      </div>

      {/* Buttons */}
      <div className="flex justify-end space-x-3 mt-6">
        <button
          type="button"
          onClick={onClose}
          className="px-6 py-2 border border-gray-600 text-gray-300 rounded-lg hover:bg-gray-700 transition"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-6 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-500 transition shadow-lg shadow-cyan-600/50"
        >
          {initialProduct ? 'Update Product' : 'Add to Inventory'}
        </button>
      </div>
    </form>
  );
}