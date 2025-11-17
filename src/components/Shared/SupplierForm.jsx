// === FILE: components/Shared/SupplierForm.jsx ===
import React, { useState, useEffect } from 'react';

// Assuming generateId is in utils, but adding a fallback for safety
const generateId = () => (typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9);

// MODIFIED: Added 'suppliers' prop for duplicate checking
export default function SupplierForm({ onSubmit, onClose, initialSupplier = null, suppliers = [] }) {
    const [form, setForm] = useState(
        initialSupplier || { id: generateId(), name: '', contact: '', email: '', gst: '' }
    );

    // MODIFIED: Changed to a single error state, like in ProductForm
    const [error, setError] = useState('');

    useEffect(() => {
        if (initialSupplier) setForm(initialSupplier);
    }, [initialSupplier]);

    // Validation functions
    const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const validatePhone = (contact) => /^[0-9]{10}$/.test(contact);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        // MODIFIED: Clear the single error on any change
        setError('');
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setError(''); // Clear previous errors

        // Trim and normalize the name
        const supplierName = form.name.trim();
        const normalizedName = supplierName.toLowerCase();

        // --- Validation ---
        if (!supplierName) {
            setError('Supplier name is required');
            return;
        }
        if (!validatePhone(form.contact)) {
            setError('Phone number must be exactly 10 digits');
            return;
        }
        if (!validateEmail(form.email)) {
            setError('Please enter a valid email address');
            return;
        }
        if (!form.gst) {
            setError('GSTIN is required');
            return;
        }

        // --- Case-insensitive Duplicate Name Check (Only on Creation) ---
        if (!initialSupplier) {
            const isDuplicate = suppliers.some(s => s.name.trim().toLowerCase() === normalizedName);
            if (isDuplicate) {
                setError(`A supplier named '${supplierName}' already exists.`);
                return; // Stop submission
            }
        }

        // --- Case-insensitive Duplicate Name Check (On Edit) ---
        if (initialSupplier) {
            const isDuplicate = suppliers.some(
                s => s.name.trim().toLowerCase() === normalizedName && s.id !== initialSupplier.id
            );
            if (isDuplicate) {
                setError(`Another supplier is already named '${supplierName}'.`);
                return; // Stop submission
            }
        }


        console.log('Form data is valid. Submitting:', form);

        // Submit with the trimmed name
        onSubmit({ ...form, name: supplierName }, !!initialSupplier);
        onClose();
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 text-gray-200">
            {/* MODIFIED: Added single error display at the top */}
            {error && (
                <div className="p-3 bg-red-900/40 border border-red-500 rounded-lg text-red-300 font-medium">
                    {error}
                </div>
            )}

            <input
                name="name"
                value={form.name}
                onChange={handleChange}
                className="p-3 w-full bg-gray-700 rounded-lg border border-gray-600 focus:ring-2 focus:ring-cyan-400"
                placeholder="Supplier Name"
                required
            />

            <div>
                <input
                    name="contact"
                    value={form.contact}
                    onChange={handleChange}
                    type="tel"
                    // MODIFIED: Removed real-time error classes
                    className="p-3 w-full bg-gray-700 rounded-lg border border-gray-600 focus:ring-2 focus:ring-cyan-400"
                    placeholder="Contact Number (10 digits)"
                    required
                />
            </div>

            <div>
                <input
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    type="email"
                    // MODIFIED: Removed real-time error classes
                    className="p-3 w-full bg-gray-700 rounded-lg border border-gray-600 focus:ring-2 focus:ring-cyan-400"
                    placeholder="Email (valid format)"
                    required
                />
            </div>

            <input
                name="gst"
                value={form.gst}
                onChange={handleChange}
                className="p-3 w-full bg-gray-700 rounded-lg border border-gray-600 focus:ring-2 focus:ring-cyan-400"
                placeholder="GSTIN"
                required
            />

            <div className="flex justify-end space-x-3 pt-4">
                <button
                    type="button"
                    onClick={onClose}
                    className="px-6 py-2 border border-gray-500 rounded-lg hover:bg-gray-600 transition"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    className="px-6 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition"
                >
                    {initialSupplier ? 'Update Supplier' : 'Add Supplier'}
                </button>
            </div>
        </form>
    );
}