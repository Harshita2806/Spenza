// src/pages/InvoicePage.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import { autoTable } from 'jspdf-autotable';
import LogoImg from "../assets/logoSpenza.png";
import * as productApi from '../api/products';
import * as invoiceApi from '../api/invoices';
import { NavigationButtons } from "../components/Navigation";

const createNewInvoiceItem = (id) => ({
    itemId: id,
    name: '',
    qty: 1,
    price: 0,
    total: 0,
    stockId: null,
    maxStock: Infinity,
});

const InvoicePage = () => {
    const [invoiceNo, setInvoiceNo] = useState('');
    const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split("T")[0]);
    const [clientName, setClientName] = useState('');
    const [clientEmail, setClientEmail] = useState('');
    const [items, setItems] = useState([createNewInvoiceItem(Date.now())]);
    const [total, setTotal] = useState(0);
    const [toast, setToast] = useState({ visible: false, message: '', bgColor: 'bg-green-500' });
    const [products, setProducts] = useState([]);

    // Load products from API
    useEffect(() => {
        const loadProducts = async () => {
            try {
                const data = await productApi.getProducts();
                setProducts(data || []);
            } catch (e) {
                showToast(`⚠️ Failed to load products: ${e.message}`, 'bg-red-500');
            }
        };
        loadProducts();
    }, []);

    // Calculate total
    useEffect(() => {
        const newTotal = items.reduce((sum, i) => sum + (i.total || 0), 0);
        setTotal(newTotal);
    }, [items]);

    // Toast helper
    const showToast = useCallback((msg, color = 'bg-green-500') => {
        setToast({ visible: true, message: msg, bgColor: color });
        setTimeout(() => setToast({ visible: false, message: '', bgColor: color }), 3000);
    }, []);

    const productOptions = products.map(p => ({
        id: p.id,
        name: p.name,
        price: parseFloat(p.sellingPrice) || 0,
        stock: parseInt(p.quantity) || 0,
    }));

    const handleAddItem = () => setItems(prev => [...prev, createNewInvoiceItem(Date.now())]);
    const handleRemoveItem = (id) => setItems(prev => prev.filter(i => i.itemId !== id));

    const handleItemChange = (id, field, value) => {
        setItems(prev => prev.map(item => {
            if (item.itemId === id) {
                let updated = { ...item, [field]: value };
                if (field === 'stockId') {
                    const product = productOptions.find(p => p.id === value);
                    if (product) {
                        updated.name = product.name;
                        updated.price = product.price;
                        updated.maxStock = product.stock;
                        updated.total = (parseFloat(updated.qty) || 0) * product.price;
                    } else updated.maxStock = Infinity;
                } else if (field === 'qty' || field === 'price') {
                    updated.total = (parseFloat(updated.qty) || 0) * (parseFloat(updated.price) || 0);
                }
                return updated;
            }
            return item;
        }));
    };

    const handleDownloadPDF = async () => {
        if (!clientName.trim()) return showToast("⚠️ Enter client name", 'bg-orange-500');
        if (items.length === 0 || items.every(i => !i.name.trim())) return showToast("⚠️ Add at least one item", 'bg-orange-500');

        // Check stock
        const stockUpdates = [];
        for (let i of items) {
            const qty = parseFloat(i.qty) || 0;
            if (i.stockId) {
                const product = products.find(p => p.id === i.stockId);
                if (!product || qty > product.quantity) {
                    return showToast(`❌ ${i.name} exceeds stock (${product?.quantity || 0})`, 'bg-red-600');
                }
                if (qty > 0) stockUpdates.push({ id: i.stockId, quantitySold: qty });
            }
        }

        // Generate PDF
        const doc = new jsPDF({ unit: "pt", format: "a4" });
        doc.setFont("times", "normal");
        doc.setFontSize(20);
        doc.setTextColor(34, 211, 238);
        doc.text("Spenza Invoice", 297.5, 40, { align: "center" });
        doc.setFontSize(10);
        doc.setTextColor(51, 65, 85);
        doc.text("Invoice No: " + (invoiceNo || "-"), 40, 80);
        doc.text("Date: " + (invoiceDate || "-"), 40, 95);
        doc.text("Bill To:", 550, 80, { align: "right" });
        doc.setFont(undefined, 'bold');
        doc.text(clientName, 550, 95, { align: "right" });
        doc.setFont(undefined, 'normal');
        doc.text(clientEmail || "-", 550, 110, { align: "right" });

        const tableRows = items.map(i => [i.name || "-", i.qty || 0, "Rs " + (i.price || 0).toFixed(2), "Rs " + (i.total || 0).toFixed(2)]);
        autoTable(doc, {
            startY: 140,
            head: [['Item', 'Qty', 'Unit Price', 'Total']],
            body: tableRows,
            theme: "grid",
            headStyles: { fillColor: [34,211,238], textColor: 255 },
            styles: { fontSize: 10 }
        });

        doc.setFont(undefined, 'bold');
        doc.text(`Grand Total: Rs ${total.toFixed(2)}`, doc.internal.pageSize.width - 30, doc.lastAutoTable.finalY + 30, { align: "right" });
        doc.save(`Invoice_${invoiceNo || clientName}_${new Date().toISOString().split('T')[0]}.pdf`);

        // Update stock in server
        try {
            for (let u of stockUpdates) {
                const prod = products.find(p => p.id === u.id);
                if (prod) await productApi.updateProduct(u.id, { ...prod, quantity: prod.quantity - u.quantitySold });
            }
            // Save invoice to server
            await invoiceApi.addInvoice({ invoiceNo, invoiceDate, clientName, clientEmail, items, total });

            showToast("✅ Invoice created & stock updated!", 'bg-green-500');
            setItems([createNewInvoiceItem(Date.now())]);
            setClientName('');
            setInvoiceNo('');
        } catch (e) {
            showToast("❌ Failed to update stock or save invoice", 'bg-red-500');
            console.error(e);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-black via-[#021b21] to-black text-white font-sans">
            <nav className="fixed top-0 w-full z-50 flex items-center justify-between px-4 sm:px-8 py-4 bg-black/80 backdrop-blur-md border-b border-gray-800 shadow-lg">
                <div className="flex items-center space-x-3">
                    <img src={LogoImg} alt="Logo" className="h-14 w-32 object-contain" />
                </div>
                <ul className="flex items-center space-x-8 text-lg font-medium">
                    <li><Link to="/home" className="hover:text-cyan-400">Home</Link></li>
                   
                </ul>
            </nav>

            <div className="flex items-center justify-center pt-32 p-4">
                <div className="bg-gray-900/70 backdrop-blur-md border border-gray-700/50 rounded-2xl p-6 sm:p-8 shadow-2xl shadow-cyan-500/10 w-full max-w-4xl">
                    <h2 className="text-2xl sm:text-3xl font-bold text-cyan-400 mb-6">Spenza Invoice Builder</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                        <input type="text" placeholder="Invoice No" value={invoiceNo} onChange={e => setInvoiceNo(e.target.value)} className="border p-3 rounded-lg w-full bg-gray-800 text-white"/>
                        <input type="date" value={invoiceDate} onChange={e => setInvoiceDate(e.target.value)} className="border p-3 rounded-lg w-full bg-gray-800 text-white"/>
                        <input type="text" placeholder="Client Name" value={clientName} onChange={e => setClientName(e.target.value)} className="border p-3 rounded-lg w-full bg-gray-800 text-white"/>
                        <input type="email" placeholder="Client Email" value={clientEmail} onChange={e => setClientEmail(e.target.value)} className="border p-3 rounded-lg w-full bg-gray-800 text-white"/>
                    </div>

                    <button onClick={handleAddItem} className="px-5 py-2 bg-cyan-400 text-black rounded-lg font-semibold mb-6">+ Add Item</button>

                    <div className="overflow-x-auto rounded-lg border border-gray-700/50 mb-6">
                        <table className="w-full min-w-[700px]">
                            <thead className="bg-gray-800/60 text-cyan-400">
                                <tr>
                                    <th className="p-3">Select Item</th>
                                    <th className="p-3">Custom Name</th>
                                    <th className="p-3 text-center">Qty</th>
                                    <th className="p-3 text-right">Price (Rs)</th>
                                    <th className="p-3 text-right">Total (Rs)</th>
                                    <th className="p-3 text-center">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-700/50">
                                {items.map(item => (
                                    <tr key={item.itemId}>
                                        <td className="p-1">
                                            <select value={item.stockId || ''} onChange={e => handleItemChange(item.itemId, 'stockId', e.target.value)} className="bg-gray-700 w-full p-2 rounded text-white">
                                                <option value="">-- Select Product --</option>
                                                {productOptions.map(p => (
                                                    <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock})</option>
                                                ))}
                                            </select>
                                        </td>
                                        <td className="p-1">
                                            <input type="text" value={item.name} onChange={e => handleItemChange(item.itemId, 'name', e.target.value)} className="w-full p-2 rounded bg-transparent text-white"/>
                                        </td>
                                        <td className="p-1 text-center">
                                            <input type="number" min="0" value={item.qty} onChange={e => handleItemChange(item.itemId, 'qty', e.target.value)} className="w-full text-center p-2 rounded bg-transparent text-white"/>
                                        </td>
                                        <td className="p-1 text-right">
                                            <input type="number" min="0" step="0.01" value={item.price} onChange={e => handleItemChange(item.itemId, 'price', e.target.value)} className="w-full text-right p-2 rounded bg-transparent text-white"/>
                                        </td>
                                        <td className="p-3 text-right">Rs {(item.total || 0).toFixed(2)}</td>
                                        <td className="p-2 text-center"><button onClick={() => handleRemoveItem(item.itemId)} className="text-red-500 font-bold text-xl">&times;</button></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex justify-between items-center mt-6">
                        <p className="text-2xl font-bold text-green-400">Total: Rs {total.toFixed(2)}</p>
                        <button onClick={handleDownloadPDF} className="px-6 py-3 bg-green-500 text-black font-semibold rounded-lg">Download PDF</button>
                    </div>
                </div>
            </div>

            {toast.visible && <div className={`fixed bottom-6 left-6 px-5 py-3 rounded-lg shadow-lg text-black ${toast.bgColor}`}>{toast.message}</div>}

            {/* === BUTTONS ADDED BACK IN === */}
          
            <Link to="/saved"
                className="fixed bottom-6 right-6 px-4 py-2 rounded-lg bg-cyan-500 text-black font-semibold hover:bg-cyan-400 transition shadow-lg shadow-cyan-400/40 text-sm sm:text-base flex items-center gap-1">
                Saved
            </Link>
            <NavigationButtons />
        </div>
    );
};

export default InvoicePage;