import React, { useState, useEffect } from "react";
import GeneralModal from "./Shared/GeneralModal";
import DetailBox from "./Stock.DetailBox";
import { calculatePriceWithGST, calculateItemCostTotal } from "./Shared/utils";

export default function ProductDetailModal({
  product,
  onClose,
  onSave,
  onUpdateProduct,
  getSupplierDetails,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedProduct, setEditedProduct] = useState(null);

  // Load product
  useEffect(() => {
    if (product) {
      setEditedProduct({ ...product });
    }
  }, [product]);

  if (!product || !editedProduct) return null;

  // Convert safely
  const qty = Number(editedProduct.quantity) || 0;
  const cost = Number(editedProduct.costPrice) || 0;
  const gst = Number(editedProduct.gst) || 0;
  const selling = Number(editedProduct.sellingPrice) || 0;
  const paid = Number(editedProduct.paidAmount) || 0;

  const totalCostValue = calculateItemCostTotal(cost, gst, qty);
  const sellingPriceWthGST = calculatePriceWithGST(selling, gst);
  const totalSellingValue = sellingPriceWthGST * qty;

  const amountDue = Math.max(0, totalCostValue - paid);
  const isPaidStatus =
    amountDue <= 0.5 ? "Fully Paid" : `Partial (Due: ₹${amountDue.toFixed(2)})`;

  // Supplier
  const supplier =
    getSupplierDetails?.(editedProduct)?.[0] || null;

  // Input handler
  const handleChange = (e) => {
    const { name, value } = e.target;

    setEditedProduct((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Save handler
  const handleSave = () => {
    const finalCostTotal = calculateItemCostTotal(cost, gst, qty);
    const updatedIsPaid = paid >= finalCostTotal - 1;

    const finalData = {
      ...editedProduct,
      quantity: qty,
      costPrice: cost,
      sellingPrice: selling,
      gst: gst,
      paidAmount: paid,
      isPaid: updatedIsPaid,
    };

    // Update Stock page
    onSave(finalData);

    // Update Supplier page
    if (onUpdateProduct) onUpdateProduct(finalData);

    setIsEditing(false);
    alert("Changes Saved Successfully ✔");
  };

  return (
    <GeneralModal
      isOpen={!!product}
      onClose={onClose}
      title="Product Details"
      size="5xl"
    >
      <div className="text-gray-200">
        {/* Header */}
        <div className="flex justify-between items-center mb-6 border-b border-gray-700 pb-4">
          <div>
            <h3 className="text-2xl font-bold text-cyan-400">
              {editedProduct.name}
            </h3>
            <p className="text-sm text-gray-400">{editedProduct.category}</p>
          </div>

          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="px-4 py-2 border border-yellow-500 text-yellow-400 rounded hover:bg-yellow-500 hover:text-black transition font-semibold"
            >
              Edit Details
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setIsEditing(false);
                  setEditedProduct({ ...product });
                }}
                className="px-4 py-2 text-gray-300 hover:text-white"
              >
                Cancel
              </button>

              <button
                onClick={handleSave}
                className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-500 transition font-bold shadow-lg shadow-green-900/50"
              >
                Save Changes
              </button>
            </div>
          )}
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Column 1 */}
          <div className="space-y-4">
            <h4 className="text-cyan-200 border-b border-gray-700 pb-1 mb-2 font-semibold">
              Inventory
            </h4>

            <div>
              <label className="text-xs text-gray-500 uppercase">
                Stock Quantity
              </label>

              {isEditing ? (
                <input
                  type="number"
                  name="quantity"
                  value={editedProduct.quantity}
                  onChange={handleChange}
                  className="w-full bg-gray-800 border border-gray-600 p-2 rounded text-white focus:border-cyan-400 outline-none"
                />
              ) : (
                <p className="text-lg font-medium">
                  {qty} {editedProduct.unit}
                </p>
              )}
            </div>

            <DetailBox label="Last Updated" value={editedProduct.date || "N/A"} />
            <DetailBox label="Description" value={editedProduct.description || "-"} />
          </div>

          {/* Column 2 */}
          <div className="space-y-4">
            <h4 className="text-cyan-200 border-b border-gray-700 pb-1 mb-2 font-semibold">
              Pricing (Per Unit)
            </h4>

            <div>
              <label className="text-xs text-gray-500 uppercase">
                Cost Price (Excl. GST)
              </label>
              {isEditing ? (
                <input
                  type="number"
                  name="costPrice"
                  value={editedProduct.costPrice}
                  onChange={handleChange}
                  className="w-full bg-gray-800 border border-gray-600 p-2 rounded text-white focus:border-cyan-400 outline-none"
                />
              ) : (
                <p className="text-lg">₹{cost}</p>
              )}
            </div>

            <div>
              <label className="text-xs text-gray-500 uppercase">
                Selling Price (Excl. GST)
              </label>
              {isEditing ? (
                <input
                  type="number"
                  name="sellingPrice"
                  value={editedProduct.sellingPrice}
                  onChange={handleChange}
                  className="w-full bg-gray-800 border border-gray-600 p-2 rounded text-white focus:border-cyan-400 outline-none"
                />
              ) : (
                <p className="text-lg">₹{selling}</p>
              )}
            </div>

            <DetailBox label="GST Rate" value={`${gst}%`} />
          </div>

          {/* Column 3 */}
          <div className="space-y-4 bg-gray-800/50 p-4 rounded-lg border border-gray-700">
            <h4 className="text-cyan-200 border-b border-gray-700 pb-1 mb-2 font-semibold">
              Financial Status
            </h4>

            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="block text-gray-500 text-xs">Total Cost Value</span>
                <span className="text-white font-mono">
                  ₹{totalCostValue.toFixed(2)}
                </span>
              </div>

              <div>
                <span className="block text-gray-500 text-xs">
                  Total Sales Value
                </span>
                <span className="text-white font-mono">
                  ₹{totalSellingValue.toFixed(2)}
                </span>
              </div>
            </div>

            <div>
              <label className="text-xs text-gray-500 uppercase">
                Amount Paid to Supplier
              </label>
              {isEditing ? (
                <input
                  type="number"
                  name="paidAmount"
                  value={editedProduct.paidAmount}
                  onChange={handleChange}
                  className="w-full bg-gray-900 border border-gray-600 p-2 rounded text-white focus:border-green-400 outline-none"
                />
              ) : (
                <p className="text-xl font-bold text-white">₹{paid}</p>
              )}
            </div>

            <div
              className={`p-3 rounded text-center border ${
                amountDue > 1
                  ? "bg-red-900/20 border-red-800 text-red-400"
                  : "bg-green-900/20 border-green-800 text-green-400"
              }`}
            >
              <span className="block text-xs uppercase tracking-wider mb-1">
                Payment Status
              </span>
              <span className="font-bold text-lg">{isPaidStatus}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-800 text-white rounded hover:bg-gray-700 border border-gray-600 transition"
          >
            Close
          </button>
        </div>
      </div>
    </GeneralModal>
  );
}
