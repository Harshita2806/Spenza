// src/pages/SavedPage.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import LogoImg from "../assets/logoSpenza.png";
import { getInvoices } from '../api/invoices'; // Import your new API function
import { NavigationButtons } from "../components/Navigation";


const SavedPage = () => {
    const [savedInvoices, setSavedInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Fetch Invoices from API
    useEffect(() => {
        const fetchInvoices = async () => {
            try {
                setLoading(true);
                const invoices = await getInvoices();
                // We reverse to show the newest invoices first
                setSavedInvoices(invoices.reverse()); 
                setError(null);
            } catch (err) {
                console.error("Error fetching invoices:", err);
                setError(`Failed to fetch saved invoices: ${err.message}`);
            } finally {
                setLoading(false);
            }
        };

        fetchInvoices();
    }, []); // Runs once on component mount

    // This function formats the API date string
    const formatDate = (dateString) => {
        try {
            return new Date(dateString).toLocaleDateString();
        } catch (e) {
            return dateString; // Fallback
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-black via-[#021b21] to-black text-white font-sans scroll-smooth">
            {/* Navbar */}
            <nav className="fixed top-0 w-full z-50 flex items-center justify-between px-4 sm:px-8 py-4 bg-black/80 backdrop-blur-md border-b border-gray-800 shadow-lg">
                <div className="flex items-center space-x-3">
                    <img src={LogoImg} alt="Logo" className="h-14 w-32 object-contain" />
                </div>
                <ul className="flex items-center space-x-8 text-lg font-medium">
                    <li><Link to="/home" className="hover:text-cyan-400">Home</Link></li>
                    
                </ul>
            </nav>

            <div className="pt-32 p-6 max-w-6xl mx-auto">
                <h1 className="text-4xl font-bold mb-8 text-cyan-400 drop-shadow-[0_0_10px_cyan] text-center">Saved Invoices</h1>

                {loading && <p className="text-center text-xl text-gray-400">Loading saved invoices...</p>}
                
                {error && <div className="p-4 bg-red-900/40 border border-red-500 rounded-lg text-red-300 text-center font-medium">{error}</div>}

                {!loading && savedInvoices.length === 0 && !error && (
                    <div className="p-10 bg-gray-900 rounded-xl text-center border border-gray-700">
                        <p className="text-xl text-gray-400">No invoices saved to the server yet.</p>
                        <Link to="/invoice" className="mt-4 inline-block px-5 py-2 rounded-lg font-semibold bg-cyan-400 text-black hover:bg-cyan-300 transition">
                            Create New Invoice
                        </Link>
                    </div>
                )}

                {!loading && savedInvoices.length > 0 && (
                    <div className="overflow-x-auto shadow-2xl rounded-xl border border-gray-700">
                        <table className="min-w-full divide-y divide-gray-700">
                            <thead className="bg-gray-800 sticky top-0">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Client</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Invoice #</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Date</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase">Total (₹)</th>
                                    {/* "Action" column is removed as we don't have the PDF blob */}
                                </tr>
                            </thead>
                            <tbody className="bg-gray-900 divide-y divide-gray-700">
                                {savedInvoices.map((invoice) => (
                                    <tr key={invoice.id} className="hover:bg-gray-800 transition">
                                        {/* Use API field names: clientName, invoiceNo, invoiceDate, total */}
                                        <td className="px-6 py-4 text-sm font-medium">{invoice.clientName}</td>
                                        <td className="px-6 py-4 text-sm">{invoice.invoiceNo}</td>
                                        <td className="px-6 py-4 text-sm">{formatDate(invoice.invoiceDate)}</td>
                                        <td className="px-6 py-4 text-right text-green-400 font-bold">₹{invoice.total}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
             <NavigationButtons />
        </div>
    );
};

export default SavedPage;