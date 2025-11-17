// === FILE: components/Supplier.Card.jsx ===
import React, { useMemo, useState } from 'react';
import { EditIcon, TrashIcon, PlusIcon } from './Shared/Icons';
import { calculateItemCostTotal } from './Shared/utils';
import StockProductModal from './Stock.ProductDetailModal';

export default function SupplierCard({
  supplier,
  linkedProducts,
  onOpenProductModal,
  onEditSupplier,
  onDeleteSupplier,
  onUpdateProduct,     // ✅ required for saving edits
}) {

  // ====== Calculate Summary ======
  const { totalCost, totalPaid, amountDue } = useMemo(() => {
    let cost = 0, paid = 0;
    linkedProducts.forEach((p) => {
      cost += calculateItemCostTotal(p.costPrice, p.gst, p.quantity);
      paid += p.paidAmount;
    });
    return { totalCost: cost, totalPaid: paid, amountDue: cost - paid };
  }, [linkedProducts]);

  // ====== Modal State ======
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const handleEditItem = (product) => {
    setSelectedProduct(product);
    setIsEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    setSelectedProduct(null);
  };

  const handleSaveEditedItem = (updatedProduct) => {
    if (typeof onUpdateProduct === "function") {
      onUpdateProduct(updatedProduct);   // ✅ updates Supplier.jsx + Stock.jsx
    } else {
      console.warn("⚠ onUpdateProduct is missing in parent!");
    }
    setIsEditModalOpen(false);
  };

  return (
    <div className="bg-gray-800 rounded-xl p-6 shadow-2xl border-l-4 border-cyan-500 flex flex-col justify-between">
      <div>
        {/* ===== Supplier Header ===== */}
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-xl font-bold text-white">{supplier.name}</h3>

          <div className="flex space-x-2">
            <button
              onClick={() => onEditSupplier(supplier)}
              className="text-yellow-500 p-1 rounded-full"
            >
              <EditIcon className="w-5 h-5" />
            </button>

            <button
              onClick={() => onDeleteSupplier(supplier.id)}
              className="text-red-500 p-1 rounded-full"
            >
              <TrashIcon className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ===== Supplier Details ===== */}
        <div className="space-y-1 text-sm text-gray-300 mb-4">
          <p><strong>Contact:</strong> {supplier.contact}</p>
          <p><strong>Email:</strong> {supplier.email}</p>
          <p><strong>GSTIN:</strong> {supplier.gst}</p>
        </div>

        {/* ===== Summary Box ===== */}
        <div className="bg-gray-900 p-3 rounded-lg border border-gray-700 mb-4">
          <h4 className="font-semibold text-cyan-400 mb-2">Purchase Summary</h4>

          <div className="space-y-1 text-sm">
            <p className="flex justify-between">
              Total Purchases:
              <span className="font-bold text-lg text-white">₹{totalCost.toFixed(2)}</span>
            </p>

            <p className="flex justify-between">
              Amount Paid:
              <span className="text-green-400">₹{totalPaid.toFixed(2)}</span>
            </p>

            <p
              className={`flex justify-between font-bold ${
                amountDue > 0 ? "text-red-400" : "text-green-400"
              }`}
            >
              Amount Due:
              <span>₹{amountDue.toFixed(2)}</span>
            </p>

            <p className="text-xs text-gray-500 mt-2">
              {linkedProducts.length} unique item(s) purchased.
            </p>
          </div>
        </div>

        {/* ===== Items Supplied ===== */}
        {linkedProducts.length > 0 && (
          <div className="mt-4 max-h-32 overflow-y-auto pr-2 border-t border-gray-700 pt-3">
            <h4 className="text-sm font-semibold text-gray-400 mb-1">Items Supplied:</h4>
            <ul className="list-disc list-inside space-y-0.5">
              {linkedProducts.map((item) => (
                <li
                  key={item.id}
                  className="text-xs text-gray-300 flex justify-between items-center truncate"
                >
                  <span>{item.name} ({item.quantity} {item.unit})</span>

                  <button
                    onClick={() => handleEditItem(item)}
                    className="text-yellow-400 hover:text-yellow-500 ml-2"
                    title="Edit Item"
                  >
                    <EditIcon className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* ===== Add Item Button ===== */}
      <button
        onClick={() => onOpenProductModal(supplier)}
        className="mt-4 w-full flex items-center justify-center px-4 py-2 bg-pink-600 text-white font-bold rounded-lg"
      >
        <PlusIcon className="w-5 h-5" />
        <span>Add Item</span>
      </button>

      {/* ===== Edit Product Modal ===== */}
      {isEditModalOpen && selectedProduct && (
        <StockProductModal
          product={selectedProduct}
          onClose={handleCloseEditModal}
          onSave={handleSaveEditedItem}
          getSupplierDetails={() => [supplier]}
        />
      )}
    </div>
  );
}
