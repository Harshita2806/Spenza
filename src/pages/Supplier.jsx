// src/pages/Supplier.jsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import SupplierForm from '../components/Shared/SupplierForm';
import GeneralModal from '../components/Shared/GeneralModal';
import ProductForm from '../components/Shared/ProductForm';
import SupplierCard from '../components/Supplier.Card';
import { PlusIcon } from '../components/Shared/Icons';
import { Link } from 'react-router-dom';
import './SupplierPage.css';
import HeroImg from '../assets/image.jpg';
import LogoImg from '../assets/logoSpenza.png';
import { calculateItemCostTotal } from '../components/Shared/utils';
import { NavigationButtons } from "../components/Navigation";

import * as supplierApi from '../api/suppliers';
import * as productApi from '../api/products';

export default function SupplierPage() {

  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);

  const [showAddSupplierModal, setShowAddSupplierModal] = useState(false);
  const [showProductModal, setShowProductModal] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [editSupplier, setEditSupplier] = useState(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterMode, setFilterMode] = useState('all');

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 3;

  useEffect(() => {
    const load = async () => {
      try {
        const [supRes, prodRes] = await Promise.all([supplierApi.getSuppliers(), productApi.getProducts()]);
        setSuppliers(supRes || []);
        setProducts(prodRes || []);
      } catch (e) {
        console.error('Error loading data', e);
      }
    };
    load();
  }, []);

  const recalcSuppliersFromProducts = (prods, sups) => {
    const nextSuppliers = (sups || []).map(s => ({ ...s }));
    const agg = {};

    (prods || []).forEach(p => {
      const sname = p.supplierName || '__unknown__';
      const totalCost = Number(calculateItemCostTotal(p.costPrice, p.gst, p.quantity) || 0);
      const paid = Number(p.paidAmount || 0);
      if (!agg[sname]) agg[sname] = { totalCost: 0, paid: 0 };
      agg[sname].totalCost += totalCost;
      agg[sname].paid += paid;
    });

    return nextSuppliers.map(s => {
      const totals = agg[s.name] || { totalCost: 0, paid: 0 };
      const amountDue = Math.max(0, totals.totalCost - totals.paid);
      return { ...s, amountDue };
    });
  };

  const refreshSuppliers = useCallback(async () => {
    try {
      const supRes = await supplierApi.getSuppliers();
      const recalced = recalcSuppliersFromProducts(products, supRes);
      setSuppliers(recalced);
    } catch (e) {
      console.error(e);
    }
  }, [products]);

  const refreshProducts = useCallback(async () => {
    try {
      const prodRes = await productApi.getProducts();
      setProducts(prodRes || []);
    } catch (e) {
      console.error(e);
    }
  }, []);

  const handleCreateSupplier = async (newSupplier) => {
    try {
      const created = await supplierApi.addSupplier(newSupplier);
      const nextSuppliers = recalcSuppliersFromProducts(products, [...suppliers, created]);
      setSuppliers(nextSuppliers);
      setShowAddSupplierModal(false);
    } catch (e) {
      console.error('create supplier failed', e);
      alert('Failed to create supplier');
    }
  };

  // ⭐⭐⭐ UPDATED HERE — FIXED UPDATE FUNCTION ⭐⭐⭐
  const handleUpdateSupplier = async (updatedSupplier) => {
    try {
      const updated = await supplierApi.updateSupplier(updatedSupplier.id, updatedSupplier);

      setSuppliers(prev =>
        prev.map(s => (s.id === updatedSupplier.id ? updatedSupplier : s))
      );

      setEditSupplier(null);
      setShowAddSupplierModal(false);

    } catch (e) {
      console.error('update supplier failed', e);
      alert('Failed to update supplier');
    }
  };
  // ⭐⭐⭐ END OF UPDATE FIX ⭐⭐⭐

  const handleDeleteSupplier = async (id) => {
    if (!window.confirm('Delete supplier? This will not delete their products automatically.')) return;
    try {
      await supplierApi.deleteSupplier(id);
      setSuppliers(prev => prev.filter(s => s.id !== id));
    } catch (e) {
      console.error('delete supplier failed', e);
      alert('Failed to delete supplier');
    }
  };

  const handleCreateProductForSupplier = async (productData) => {
    try {
      const productToCreate = { ...productData, id: productData.id || undefined };
      await productApi.addProduct(productToCreate);
      await refreshProducts();
      await refreshSuppliers();
      setShowProductModal(false);
      setSelectedSupplier(null);
    } catch (e) {
      console.error('create product failed', e);
      alert('Failed to add product');
    }
  };

  const handleUpdateProductFromCard = async (updatedProduct) => {
    try {
      await productApi.updateProduct(updatedProduct.id, updatedProduct);
      await refreshProducts();
      await refreshSuppliers();
    } catch (e) {
      console.error('update product failed', e);
      alert('Failed to update product');
    }
  };

  const getLinkedProducts = useCallback((supplierId) => {
    const sup = suppliers.find(s => s.id === supplierId);
    if (!sup) return [];
    return (products || []).filter(p => p.supplierName === sup.name);
  }, [suppliers, products]);

  const filtered = useMemo(() => {
    let list = suppliers ? [...suppliers] : [];
    if (filterMode === 'hasProducts') list = list.filter(s => getLinkedProducts(s.id).length > 0);
    if (filterMode === 'noProducts') list = list.filter(s => getLinkedProducts(s.id).length === 0);
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      list = list.filter(s => s.name?.toLowerCase().includes(q) || s.contact?.toLowerCase().includes(q));
    }
    return list;
  }, [suppliers, searchTerm, filterMode, getLinkedProducts]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentSuppliers = filtered.slice(startIndex, startIndex + itemsPerPage);

  useEffect(() => { setCurrentPage(1); }, [searchTerm, filterMode]);

  const openCreationModal = (supplier = null) => {
    setEditSupplier(supplier);
    setShowAddSupplierModal(true);
  };

  const openProductModal = (supplier) => {
    setSelectedSupplier(supplier);
    setShowProductModal(true);
  };

  const closeProductModal = () => {
    setSelectedSupplier(null);
    setShowProductModal(false);
  };

  return (
    <div className="min-h-screen bg-black text-white font-sans scroll-smooth">

      {/* NAVBAR */}
      <nav className="fixed top-0 w-full z-50 flex items-center justify-between px-6 py-4 bg-black/80 backdrop-blur-md border-b border-gray-800 shadow-lg">
        <img src={LogoImg} alt="Logo" className="h-14 w-32 object-contain" />
         <ul className="hidden md:flex items-center space-x-10 text-white text-lg font-medium">
                 <li><Link to="/home" className="relative group">Home</Link></li>
                
               </ul>
      </nav>

      {/* HERO */}
      <section className="flex flex-col md:flex-row items-center justify-between min-h-screen max-w-7xl mx-auto px-6 md:space-x-32 pt-32 pb-16">
        <div className="md:w-1/2">
          <h1 className="text-5xl md:text-6xl font-extrabold text-cyan-400 mb-12 leading-tight">
            <span className="block">
              {['Streamline', 'Your'].map((word, index) => (
                <span key={index} className="inline-block opacity-0 animate-wordFade mr-3" style={{ animationDelay: `${index * 0.3}s` }}>{word}</span>
              ))}
            </span>
            <span className="block mt-2">
              {['Supply', 'Network'].map((word, index) => (
                <span key={index} className="inline-block opacity-0 animate-wordFade mr-3" style={{ animationDelay: `${(index + 2) * 0.3}s`, transform: 'translateY(5px)' }}>{word}</span>
              ))}
            </span>
          </h1>
          <p className="text-gray-300 text-lg mb-16">Connect, manage, and track your vendors and purchases in a professional, centralized dashboard.</p>
          <a href="#suppliers" className="bg-gradient-to-r from-cyan-400 to-blue-500 text-black px-8 py-3 rounded-full font-semibold shadow-lg hover:scale-105 transition-transform">Start Managing</a>
        </div>

        <div className="w-full md:w-1/2 flex justify-center mt-12 md:mt-0 animate-fadeInUp">
          <img src={HeroImg} alt="Suppliers" className="object-contain w-full max-h-[600px]" />
        </div>
      </section>

      {/* SUPPLIERS SECTION */}
      <div id="suppliers" className="p-6 md:p-10 max-w-7xl mx-auto">
        <h2 className="text-4xl font-extrabold text-cyan-200 mb-8 pt-8 glowing-heading">Supplier Management</h2>

        {/* SEARCH + FILTERS */}
        <section className="mb-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">

            <div className="flex items-center gap-3 w-full md:w-1/2">
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search suppliers..."
                className="w-full p-3 pl-4 bg-gray-800 text-white rounded-lg border border-gray-700"
              />

              <select value={filterMode} onChange={(e) => setFilterMode(e.target.value)}
                className="p-3 bg-gray-800 text-white rounded-lg border border-gray-700">
                <option value="all">All Suppliers</option>
                <option value="hasProducts">Has Products</option>
                <option value="noProducts">No Products</option>
              </select>
            </div>

            <button
              onClick={() => openCreationModal()}
              className="inline-flex items-center space-x-2 px-6 py-3 bg-cyan-600 hover:bg-cyan-700 text-white font-bold rounded-lg w-full md:w-auto justify-center">
              <PlusIcon className="w-5 h-5" />
              <span>Add New Supplier</span>
            </button>

          </div>
        </section>

        {/* SUPPLIER CARDS */}
        <section>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {currentSuppliers.length > 0 ? currentSuppliers.map(supplier => (
              <SupplierCard
                key={supplier.id}
                supplier={supplier}
                linkedProducts={getLinkedProducts(supplier.id)}
                onOpenProductModal={openProductModal}
                onEditSupplier={openCreationModal}
                onDeleteSupplier={handleDeleteSupplier}
                onUpdateProduct={handleUpdateProductFromCard}
              />
            )) : (
              <div className="col-span-full text-center p-10 bg-gray-900 rounded-xl">
                <p className="text-xl text-gray-400">No suppliers found.</p>
              </div>
            )}
          </div>

          {/* PAGINATION */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center space-x-4 mt-10">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="px-5 py-2 text-lg rounded-lg font-semibold border-2 border-cyan-400">
                ⟵ Previous
              </button>

              <div className="flex space-x-2">
                {Array.from({ length: totalPages }, (_, i) => (
                  <button key={i + 1}
                    onClick={() => setCurrentPage(i + 1)}
                    className="w-9 h-9 flex items-center justify-center rounded-lg border-2">
                    {i + 1}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="px-5 py-2 text-lg rounded-lg font-semibold border-2 border-cyan-400">
                Next ⟶
              </button>
            </div>
          )}
        </section>
      </div>

      {/* SUPPLIER MODAL */}
      <GeneralModal
        isOpen={showAddSupplierModal}
        title={editSupplier ? 'Edit Supplier Details' : 'Add New Supplier'}
        onClose={() => setShowAddSupplierModal(false)}
      >
        <SupplierForm
          onSubmit={(data, isEdit) => (isEdit ? handleUpdateSupplier(data) : handleCreateSupplier(data))}
          onClose={() => setShowAddSupplierModal(false)}
          initialSupplier={editSupplier}
          suppliers={suppliers}
        />
      </GeneralModal>

      {/* PRODUCT MODAL */}
      <GeneralModal
        isOpen={showProductModal}
        title={`Add Product for ${selectedSupplier?.name || 'Supplier'}`}
        onClose={closeProductModal}
        size="xl"
      >
        {selectedSupplier && (
          <ProductForm
            onSubmit={(productData) => {
              const pd = { ...productData, supplierName: selectedSupplier.name };
              handleCreateProductForSupplier(pd);
            }}
            suppliers={suppliers}
            defaultSupplier={selectedSupplier}
            onClose={closeProductModal}
            products={products}
          />
        )}
      </GeneralModal>

      <div> <NavigationButtons /></div>
    </div>
     
  );
}
