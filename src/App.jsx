// === FILE: src/App.jsx ===
import React, { useState, useEffect, useCallback } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

// Pages
import AuthPage from "./pages/AuthPage";
import ReportPage from "./pages/ReportPage";
import InvoicePage from "./pages/InvoicePage";
import SavedPage from "./pages/SavedPage";
import LandingPage from "./pages/LandingPage";
import Stock from "./pages/Stock";
import Supplier from "./pages/Supplier";

// Utils
import {
  getInitialData,
  saveToLocalStorage,
  generateId,
  INITIAL_PRODUCTS,
  INITIAL_SUPPLIERS,
} from "./components/Shared/utils";

export default function App() {
  // --- Global State ---
  const [products, setProducts] = useState(() =>
    getInitialData("inventory_products", INITIAL_PRODUCTS)
  );
  const [suppliers, setSuppliers] = useState(() =>
    getInitialData("inventory_suppliers", INITIAL_SUPPLIERS)
  );
  // Note: Transactions and Purchases are handled within ReportPage using local storage directly.

  // --- Persist Data ---
  useEffect(
    () => saveToLocalStorage("inventory_products", products),
    [products]
  );
  useEffect(
    () => saveToLocalStorage("inventory_suppliers", suppliers),
    [suppliers]
  );

  // --- Supplier CRUD ---
  const createNewSupplier = useCallback((supplierData) => {
    const newSupplier = { ...supplierData, id: generateId() };
    setSuppliers((prev) => [...prev, newSupplier]);
    return newSupplier;
  }, []);

  const updateSupplier = useCallback((updatedSupplier) => {
    setSuppliers((prev) =>
      prev.map((s) => (s.id === updatedSupplier.id ? updatedSupplier : s))
    );
  }, []);

  const deleteSupplier = useCallback(
    (supplierId) => {
      const deletedSupplierName = suppliers.find(
        (s) => s.id === supplierId
      )?.name;
      setSuppliers((prev) => prev.filter((s) => s.id !== supplierId));
      if (deletedSupplierName) {
        setProducts((prev) =>
          prev.map((p) =>
            p.supplierName === deletedSupplierName
              ? { ...p, supplierName: "Deleted Supplier", supplierContact: "" }
              : p
          )
        );
      }
    },
    [suppliers]
  );

  // --- Product CRUD ---
  const handleProductSync = useCallback(
    (productData, isEditing = false) => {
      // ensure supplier exists
      let linkedSupplier = suppliers.find(
        (s) => s.name === productData.supplierName
      );
      if (!linkedSupplier) {
        const newSupplier = {
          id: generateId(),
          name: productData.supplierName,
          contact: productData.supplierContact || "",
          email: "",
          gst: productData.gst || "",
        };
        setSuppliers((prev) => [...prev, newSupplier]);
        linkedSupplier = newSupplier;
      }

      if (isEditing) {
        setProducts((prev) =>
          prev.map((p) => (p.id === productData.id ? productData : p))
        );
      } else {
        setProducts((prev) => [...prev, productData]);
      }
    },
    [suppliers]
  );

  const deleteProduct = useCallback((productId) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
  }, []);

  const getProductSupplierDetails = useCallback(
    (product) => {
      const supplier = suppliers.find(
        (s) => s.name === product.supplierName
      );
      return supplier ? [supplier] : [];
    },
    [suppliers]
  );

  // === NEW: Function to update stock after an invoice sale ===
  const updateProductStock = useCallback((productUpdates) => {
    setProducts(prevProducts => 
      prevProducts.map(p => {
        const update = productUpdates.find(up => up.id === p.id);
        if (update) {
          // Subtract quantitySold and use Math.max(0, ...) to prevent negative stock
          return { ...p, quantity: Math.max(0, (parseInt(p.quantity) || 0) - (parseInt(update.quantitySold) || 0)) };
        }
        return p;
      })
    );
  }, []);


  // --- Routes ---
  return (
    <Routes>
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/report" element={<ReportPage products={products} suppliers={suppliers} />} />
      
      <Route 
        path="/invoice" 
        element={<InvoicePage products={products} updateStock={updateProductStock} />} 
      />
      
      <Route path="/saved" element={<SavedPage />} />
      <Route path="/home" element={<LandingPage />} />

      <Route
        path="/stock"
        element={
          <Stock
            products={products}
            suppliers={suppliers}
            handleProductSync={handleProductSync}
            deleteProduct={deleteProduct}
            getSupplierDetails={getProductSupplierDetails}
            updateProduct={(p) =>
              setProducts((prev) => prev.map((x) => (x.id === p.id ? p : x)))
            }
          />
        }
      />

      <Route
        path="/supplier"
        element={
          <Supplier
            suppliers={suppliers}
            products={products}
            createNewSupplier={createNewSupplier}
            updateSupplier={updateSupplier}
            deleteSupplier={deleteSupplier}
            handleProductSync={handleProductSync}
          />
        }
      />

      <Route path="*" element={<Navigate to="/auth" replace />} />
    </Routes>
  );
}