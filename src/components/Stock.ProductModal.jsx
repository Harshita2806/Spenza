// === FILE: src/components/Stock.ProductDetailModal.jsx ===
import React, { useMemo, useState } from 'react';
import GeneralModal from './Shared/GeneralModal';
import DetailBox from './Stock.DetailBox';
import { calculatePriceWithGST, calculateItemCostTotal } from './Shared/utils';

export default function ProductDetailModal({
  product,
  onClose,
  getSupplierDetails,
  onSave, // ✅ Added to handle edits
}) {
  // Editable copy
  const [editableProduct, setEditableProduct] = useState({ ...product });
  const [isEditing, setIsEditing] = useState(false);

  // Derived values
  const sellingPriceWthGST = calculatePriceWithGST(editableProduct.sellingPrice, editableProduct.gst).toFixed(2);
  const costPriceWthGST = calculatePriceWithGST(editableProduct.costPrice, editableProduct.gst).toFixed(2);
  const totalCostValue = calculateItemCostTotal(editableProduct.costPrice, editableProduct.gst, editableProduct.quantity).toFixed(2);
  const totalSellingValue = (sellingPriceWthGST * editableProduct.quantity).toFixed(2);
  const totalProfit = (totalSellingValue - totalCostValue).toFixed(2);
  const isPaidStatus = editableProduct.isPaid ? 'Fully Paid' : `Partial (₹${editableProduct.paidAmount.toFixed(2)})`;

  // Supplier info
  const supplier = useMemo(() => {
    const details = getSupplierDetails(editableProduct);
    return details.length > 0 ? details[0] : null;
  }, [editableProduct, getSupplierDetails]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditableProduct((prev) => ({
      ...prev,
      [name]: name === 'quantity' || name === 'costPrice' || name === 'sellingPrice' || name === 'paidAmount' || name === 'gst'
        ? parseFloat(value) || 0
        : value,
    }));
  };

  const handleSave = () => {
    onSave(editableProduct);
    setIsEditing(false);
  };

  return (
    <GeneralModal
      isOpen={!!product}
      onClose={onClose}
      title={isEditing ? 'Edit Product' : 'Product Details'}
      size="4xl"
    >
      <div className="text-gray-200 space-y-6">
        {/* Product Info */}
        <div className="p-4 bg-gray-800 rounded-lg border border-gray-700">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-xl font-semibold text-cyan-400">
              {editableProduct.name}
            </h3>
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="text-yellow-400 hover:text-yellow-500 text-sm font-medium border border-yellow-500 px-3 py-1 rounded-lg"
              >
                Edit
              </button>
            ) : (
              <button
                onClick={handleSave}
                className="text-green-400 hover:text-green-500 text-sm font-medium border border-green-500 px-3 py-1 rounded-lg"
              >
                Save
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {isEditing ? (
              <>
                <div>
                  <label className="text-xs text-gray-400">Product Name</label>
                  <input
                    type="text"
                    name="name"
                    value={editableProduct.name}
                    onChange={handleChange}
                    className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs text-gray-400">Category</label>
                  <input
                    type="text"
                    name="category"
                    value={editableProduct.category || ''}
                    onChange={handleChange}
                    className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs text-gray-400">Quantity</label>
                  <input
                    type="number"
                    name="quantity"
                    value={editableProduct.quantity}
                    onChange={handleChange}
                    className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs text-gray-400">Unit</label>
                  <input
                    type="text"
                    name="unit"
                    value={editableProduct.unit || ''}
                    onChange={handleChange}
                    className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs text-gray-400">Cost Price</label>
                  <input
                    type="number"
                    name="costPrice"
                    value={editableProduct.costPrice}
                    onChange={handleChange}
                    className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs text-gray-400">Selling Price</label>
                  <input
                    type="number"
                    name="sellingPrice"
                    value={editableProduct.sellingPrice}
                    onChange={handleChange}
                    className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs text-gray-400">GST (%)</label>
                  <input
                    type="number"
                    name="gst"
                    value={editableProduct.gst}
                    onChange={handleChange}
                    className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs text-gray-400">Paid Amount</label>
                  <input
                    type="number"
                    name="paidAmount"
                    value={editableProduct.paidAmount}
                    onChange={handleChange}
                    className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-sm"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="text-xs text-gray-400">Description</label>
                  <textarea
                    name="description"
                    value={editableProduct.description || ''}
                    onChange={handleChange}
                    className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-sm"
                  />
                </div>
              </>
            ) : (
              <>
                <DetailBox label="Category" value={editableProduct.category || 'N/A'} />
                <DetailBox label="Current Stock" value={`${editableProduct.quantity} ${editableProduct.unit}`} highlight />
                <DetailBox label="Last Updated" value={editableProduct.date || 'N/A'} />
                <DetailBox label="Description" value={editableProduct.description || 'No description.'} colSpan="col-span-full" />
              </>
            )}
          </div>
        </div>

        {/* Financials */}
        {!isEditing && (
          <div className="p-4 bg-gray-800 rounded-lg border border-gray-700">
            <h3 className="text-lg font-semibold mb-3 text-gray-300">Financials</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <DetailBox label="Cost Price (w/ GST)" value={`₹${costPriceWthGST}`} />
              <DetailBox label="Selling Price (w/ GST)" value={`₹${sellingPriceWthGST}`} />
              <DetailBox label="GST Rate" value={`${editableProduct.gst}%`} />
              <DetailBox label="Payment Status" value={isPaidStatus} />

              <DetailBox label="Total Stock Value (Cost)" value={`₹${totalCostValue}`} bgColor="bg-gray-700/50" highlight />
              <DetailBox label="Total Stock Value (Sell)" value={`₹${totalSellingValue}`} bgColor="bg-gray-700/50" highlight />
              <DetailBox label="Total Potential Profit" value={`₹${totalProfit}`} bgColor={totalProfit >= 0 ? 'bg-green-800/40' : 'bg-red-800/40'} highlight />
            </div>
          </div>
        )}

        {/* Supplier Info */}
        {!isEditing && (
          <div className="p-4 bg-gray-800 rounded-lg border border-gray-700">
            <h3 className="text-lg font-semibold mb-3 text-gray-300">Supplier Information</h3>
            {supplier ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <DetailBox label="Supplier Name" value={supplier.name} />
                <DetailBox label="Contact" value={supplier.contact || 'N/A'} />
                <DetailBox label="Email" value={supplier.email || 'N/A'} />
                <DetailBox label="GSTIN" value={supplier.gst || 'N/A'} colSpan="col-span-2" />
              </div>
            ) : (
              <p className="text-gray-400">No supplier details found for {editableProduct.supplierName}.</p>
            )}
          </div>
        )}

        {/* Footer Buttons */}
        <div className="mt-6 flex justify-end space-x-3">
          {isEditing && (
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-6 py-2 border border-gray-600 text-gray-300 rounded-lg hover:bg-gray-700 transition"
            >
              Cancel
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 border border-gray-600 text-gray-300 rounded-lg hover:bg-gray-700 transition"
          >
            Close
          </button>
        </div>
      </div>
    </GeneralModal>
  );
}
