// src/pages/Stock.jsx
import React, { useState, useMemo, useEffect } from 'react';
import ProductForm from '../components/Shared/ProductForm';
import GeneralModal from '../components/Shared/GeneralModal';
import ProductDetailModal from '../components/Stock.ProductDetailModal';
import { SearchIcon, PlusIcon, EditIcon, TrashIcon } from '../components/Shared/Icons';
import { calculateItemCostTotal, calculatePriceWithGST } from '../components/Shared/utils';
import Image21 from '../assets/image21.png';
import './StockPage.css';
import { Link } from 'react-router-dom';
import LogoImg from '../assets/logoSpenza.png';
import * as productApi from '../api/products';
import * as supplierApi from '../api/suppliers';
import { NavigationButtons } from "../components/Navigation";

export default function StockPage() {
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);

  // Modal & UI state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showProductModal, setShowProductModal] = useState(null);
  const [editProduct, setEditProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSupplier, setFilterSupplier] = useState('All Suppliers');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Load products and suppliers
  useEffect(() => {
    const loadData = async () => {
      try {
        const [prodRes, supRes] = await Promise.all([
          productApi.getProducts(),
          supplierApi.getSuppliers()
        ]);
        setProducts(prodRes || []);
        setSuppliers(supRes || []);
      } catch (e) {
        console.error('Failed to load products or suppliers', e);
      }
    };
    loadData();
  }, []);

  // Refresh all data
  const refreshAll = async () => {
    try {
      const [prodRes, supRes] = await Promise.all([
        productApi.getProducts(),
        supplierApi.getSuppliers()
      ]);
      setProducts(prodRes || []);
      setSuppliers(supRes || []);
    } catch (e) { console.error(e); }
  };

  // Create product
  const localCreateProduct = async (newProduct) => {
    try {
      await productApi.addProduct(newProduct);
      await refreshAll();
      setShowCreateModal(false);
    } catch (e) {
      console.error('create product failed', e);
      alert('Failed to add product');
    }
  };

  // Update product
  const localUpdateProduct = async (updatedProduct) => {
    try {
      await productApi.updateProduct(updatedProduct.id, updatedProduct);
      await refreshAll();
    } catch (e) {
      console.error('update product failed', e);
      alert('Failed to update product');
    }
  };

  // Delete product
  const localDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await productApi.deleteProduct(id);
      await refreshAll();
    } catch (e) {
      console.error('delete product failed', e);
      alert('Failed to delete product');
    }
  };

  // Update stock after invoice
  const handleStockUpdateFromInvoice = async (updates) => {
    try {
      const updatedProducts = await Promise.all(
        updates.map(async (u) => {
          const newQty = await productApi.updateStockQuantity(u.id, u.quantitySold);
          return { id: u.id, quantity: newQty };
        })
      );
      setProducts(prev => prev.map(p => {
        const upd = updatedProducts.find(up => up.id === p.id);
        return upd ? { ...p, quantity: upd.quantity } : p;
      }));
    } catch (e) {
      console.error('Failed to update stock from invoice', e);
    }
  };

  // Supplier options and categories
  const supplierOptions = useMemo(() => ['All Suppliers', ...(suppliers || []).map(s => s.name || '')], [suppliers]);
  const uniqueCategories = useMemo(() => {
    const catMap = new Map();
    (products || []).forEach(p => {
      if (p.category) {
        const normalizedCat = p.category.trim().toLowerCase();
        if (!catMap.has(normalizedCat)) catMap.set(normalizedCat, p.category);
      }
    });
    return ['All', ...Array.from(catMap.values())];
  }, [products]);

  // Filtered products
  const filtered = useMemo(() => {
    let res = products || [];
    const normalizedSelectedCategory = selectedCategory !== 'All' ? selectedCategory.trim().toLowerCase() : null;
    const normalizedFilterSupplier = filterSupplier !== 'All Suppliers' ? filterSupplier.trim().toLowerCase() : null;
    const q = searchTerm ? searchTerm.toLowerCase() : null;

    res = res.filter(p => {
      const isCategoryMatch = !normalizedSelectedCategory || (p.category && p.category.trim().toLowerCase() === normalizedSelectedCategory);
      const isSupplierMatch = !normalizedFilterSupplier || (p.supplierName && p.supplierName.trim().toLowerCase() === normalizedFilterSupplier);
      const isSearchMatch = !q || (
        (p.name?.toLowerCase().includes(q)) ||
        (p.category?.toLowerCase().includes(q)) ||
        (p.description?.toLowerCase().includes(q)) ||
        (p.supplierName?.toLowerCase().includes(q))
      );
      return isCategoryMatch && isSupplierMatch && isSearchMatch;
    });
    return res;
  }, [products, selectedCategory, filterSupplier, searchTerm]);

  const openEdit = (product) => {
    setEditProduct(product);
    setShowCreateModal(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-[#021b21] to-black text-white font-sans scroll-smooth">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 flex items-center justify-between px-4 sm:px-8 py-4 bg-black/80 backdrop-blur-md border-b border-gray-800 shadow-lg">
        <div className="flex items-center space-x-3">
          <img src={LogoImg} alt="Logo" className="h-16 w-36 object-contain" />
        </div>
        <ul className="hidden md:flex items-center space-x-10 text-white text-lg font-medium">
          <li><Link to="/home" className="relative group">Home</Link></li>
         
        </ul>
      </nav>

      {/* Hero Section */}
      <section className="flex flex-col md:flex-row items-center justify-between max-w-7xl mx-auto px-6 py-16 space-x-32 pt-32">
        <div className="w-full md:w-1/2 flex justify-center animate-fadeInUp">
          <img src={Image21} alt="About Spenza" />
        </div>
        <div className="w-full md:w-1/2 mt-8 md:mt-0">
          <h1 className="hero-text text-5xl md:text-6xl font-bold mb-4">Manage Your</h1>
          <h1 className="hero-text text-5xl md:text-6xl font-bold mb-4">Products</h1>
          <h1 className="hero-text text-4xl md:text-5xl font-bold mb-12">with Ease</h1>
          <p className="text-gray-300 mb-12 text-[18px] opacity-0 animate-fadeInUp" style={{ animationDelay: '1600ms' }}>
            Create, update, and showcase products. Get clear insights into stock, pricing, and reviews — all in one place.
          </p>
          <a href="#display-section" className="bg-gradient-to-r from-cyan-400 to-blue-500 text-black font-semibold px-6 py-3 rounded-full shadow-lg hover:opacity-90 transition opacity-0 animate-fadeInUp" style={{ animationDelay: '2000ms' }}>
            Get Started
          </a>
        </div>
      </section>

      {/* Display Section */}
      <div id="display-section" className="p-6 md:p-10 max-w-7xl mx-auto pt-16">
        <section className="bg-gray-900 p-4 md:p-6 rounded-xl shadow-2xl mb-8 border border-gray-700">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="relative w-full md:w-1/3">
              <input value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Search by Item, Category, Supplier..." className="w-full p-3 pl-10 bg-gray-800 text-white rounded-lg border border-gray-600 focus:ring-cyan-400 focus:border-cyan-400" />
              <SearchIcon className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
            </div>
            <div className="flex items-center space-x-3 w-full md:w-auto justify-end">
              <select value={filterSupplier} onChange={e => setFilterSupplier(e.target.value)} className="p-3 bg-gray-800 text-white rounded-lg border border-gray-600 focus:ring-cyan-400 focus:border-cyan-400">
                {supplierOptions.map(c => <option key={c}>{c}</option>)}
              </select>
              <button onClick={() => { setEditProduct(null); setShowCreateModal(true); }} className="flex items-center px-6 py-3 bg-cyan-600 rounded-lg text-white font-bold hover:bg-cyan-700 transition">
                <PlusIcon className="w-5 h-5 mr-2" /> Add New Product
              </button>
            </div>
          </div>
        </section>

        {/* Products Table */}
        <section>
          <div className="flex border-b border-gray-700 overflow-x-auto mb-4 no-scrollbar">
            {uniqueCategories.map(cat => (
              <button key={cat} onClick={() => setSelectedCategory(cat)} className={`px-5 py-2 text-sm font-semibold whitespace-nowrap ${selectedCategory.trim().toLowerCase() === cat.trim().toLowerCase() ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-gray-400 hover:text-cyan-300'}`}>{cat}</button>
            ))}
          </div>

          <div className="overflow-x-auto overflow-y-auto max-h-[500px] shadow-2xl rounded-xl border border-gray-700" id="form-section">
            <table className="min-w-full divide-y divide-gray-700">
              <thead className="bg-gray-800 sticky top-0 z-10"><tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">S.No.</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Item Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Stock</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Sell Price (w/ GST)</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Cost Price (w/ GST)</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Total Cost (w/ GST)</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-400 uppercase">Actions</th>
              </tr></thead>
              <tbody className="bg-gray-900 divide-y divide-gray-700">
                {filtered.length === 0 ? (
                  <tr><td colSpan={8} className="px-6 py-8 text-center text-xl text-gray-400">No products found matching the current filters.</td></tr>
                ) : (
                  filtered.map((product, idx) => {
                    const costTotal = calculateItemCostTotal(product.costPrice, product.gst, product.quantity);
                    const sellingPriceWthGST = calculatePriceWithGST(product.sellingPrice, product.gst);
                    const costPriceWthGST = calculatePriceWithGST(product.costPrice, product.gst);
                    return (
                      <tr key={product.id} className="hover:bg-gray-800 transition">
                        <td className="px-6 py-4">{idx + 1}</td>
                        <td className="px-6 py-4">
                          <button onClick={() => setShowProductModal(product)} className="text-cyan-400 underline hover:text-cyan-300 transition">{product.name}</button>
                        </td>
                        <td className="px-6 py-4">{product.category}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-2">
                            <button onClick={() => localUpdateProduct({ ...product, quantity: Math.max(0, Number(product.quantity || 0) - 1) })} className="px-2 py-0.5 rounded bg-gray-700 hover:bg-red-700 transition" title="Decrease">-</button>
                            <span className={`font-medium min-w-[24px] text-center ${product.quantity < 5 ? 'text-red-500 font-bold' : ''}`}>{product.quantity}</span>
                            <button onClick={() => localUpdateProduct({ ...product, quantity: Number(product.quantity || 0) + 1 })} className="px-2 py-0.5 rounded bg-gray-700 hover:bg-green-700 transition" title="Increase">+</button>
                            <span className="text-gray-400 text-sm">{product.unit}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">₹{sellingPriceWthGST.toFixed(2)}</td>
                        <td className="px-6 py-4">₹{costPriceWthGST.toFixed(2)}</td>
                        <td className="px-6 py-4 font-semibold text-green-400">₹{costTotal.toFixed(2)}</td>
                        <td className="px-6 py-4">
                          <div className="flex space-x-2 justify-center">
                            <button onClick={() => openEdit(product)} title="Edit" className="text-yellow-500 p-2 rounded-full hover:bg-gray-700 transition"><EditIcon className="w-5 h-5" /></button>
                            <button onClick={() => localDeleteProduct(product.id)} title="Delete" className="text-red-500 p-2 rounded-full hover:bg-gray-700 transition"><TrashIcon className="w-5 h-5" /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Modals */}
      {showProductModal && (
        <ProductDetailModal 
          product={showProductModal} 
          onClose={() => setShowProductModal(null)} 
          getSupplierDetails={(p) => suppliers.filter(s => s.name === p.supplierName)} 
          onSave={(updated) => { localUpdateProduct(updated); setShowProductModal(null); }} 
        />
      )}

      <GeneralModal isOpen={showCreateModal} title={editProduct ? 'Edit Product Details' : 'New Product Creation'} onClose={() => { setShowCreateModal(false); setEditProduct(null); }} size="xl">
        <ProductForm 
          onSubmit={(data, isEdit) => { if (isEdit) localUpdateProduct(data); else localCreateProduct(data); }} 
          suppliers={suppliers} 
          onClose={() => { setShowCreateModal(false); setEditProduct(null); }} 
          initialProduct={editProduct} 
          products={products} 
        />
      </GeneralModal>

      <NavigationButtons />
    </div>
  );
}
