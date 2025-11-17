// === FILE: src/pages/ReportPage.jsx ===
import React, { useState, useEffect, useMemo } from "react";
import { Bar, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Link } from "react-router-dom";
import LogoImg from "../assets/logoSpenza.png";
import {
  calculateItemCostTotal,
  calculateTotalAmountDue,
} from "../components/Shared/utils";

// Import your new API functions
import { getInvoices } from "../api/invoices";
import { getProducts } from "../api/products";
import { getSuppliers } from "../api/suppliers";
import { NavigationButtons } from "../components/Navigation";

// Register ChartJS elements
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

// This component no longer needs props, as it fetches its own data.
export default function ReportPage() {
  const [filter, setFilter] = useState("month");

  // State to hold the data from the API
  const [invoices, setInvoices] = useState([]);
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);

  // State for loading and errors
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // useEffect to fetch all data on component mount
  useEffect(() => {
    async function loadReportData() {
      try {
        setIsLoading(true);
        // Fetch all three data sources in parallel
        const [invoiceData, productData, supplierData] = await Promise.all([
          getInvoices(),
          getProducts(),
          getSuppliers(),
        ]);

        setInvoices(invoiceData);
        setProducts(productData);
        setSuppliers(supplierData);
        setError(null);
      } catch (err) {
        setError(err.message || "Failed to fetch report data");
      } finally {
        setIsLoading(false);
      }
    }
    loadReportData();
  }, []); // Empty array means this runs once on mount

  // Filter data by selected time period
  const filterByDate = (data, dateField) => {
    const now = new Date();
    return data.filter((item) => {
      // Use new Date() which works with API (ISO) date strings
      const date = new Date(item[dateField]); 
      
      switch (filter) {
        case "day":
          return date.toDateString() === now.toDateString();
        case "week":
          const weekAgo = new Date(now);
          weekAgo.setDate(now.getDate() - 7);
          return date >= weekAgo;
        case "month":
          return (
            date.getMonth() === now.getMonth() &&
            date.getFullYear() === now.getFullYear()
          );
        case "year":
          return date.getFullYear() === now.getFullYear();
        default:
          return true;
      }
    });
  };

  // --- All Calculations (now based on state) ---

  // ✅ *** FIXED THIS LINE ***
  const filteredInvoices = useMemo(
    // Now uses the correct 'invoiceDate' field from your API
    () => filterByDate(invoices, "invoiceDate"), 
    [invoices, filter]
  );

  // ✅ *** FIXED THIS LINE ***
  const totalRevenue = useMemo(
    () =>
      filteredInvoices.reduce(
        // Now uses the correct 'total' field from your API
        (sum, inv) => sum + (parseFloat(inv.total) || 0), 
        0
      ),
    [filteredInvoices]
  );

  // Inventory & Supplier Metrics (based on state)
  const lowStockProducts = useMemo(
    // This assumes your product API has a 'quantity' field
    () => products.filter((p) => (parseInt(p.quantity) || 0) < 10).length,
    [products]
  );

  const totalInventoryValue = useMemo(
    () =>
      products.reduce(
        // This assumes your product API has these fields
        (sum, p) =>
          sum + calculateItemCostTotal(p.costPrice, p.gst, p.quantity),
        0
      ),
    [products]
  );

  const totalSuppliers = useMemo(() => suppliers.length, [suppliers]);

  const totalAmountDue = useMemo(
    () => calculateTotalAmountDue(products, suppliers),
    [products, suppliers]
  );

  // Category Chart Data (based on state)
  const categoryData = useMemo(() => {
    const counts = new Map();
    products.forEach((product) => {
      // This assumes your product API has a 'category' field
      const category = product.category || "Uncategorized";
      counts.set(category, (counts.get(category) || 0) + 1);
    });
    return {
      labels: Array.from(counts.keys()),
      data: Array.from(counts.values()),
    };
  }, [products]);

  // --- Chart Definitions (No change) ---

  const categoryChartData = {
    labels: categoryData.labels,
    datasets: [
      {
        data: categoryData.data,
        backgroundColor: [
          "#22d3ee",
          "#4ade80",
          "#a78bfa",
          "#facc15",
          "#f87171",
          "#fb923c",
        ],
        borderColor: "#021b21",
        borderWidth: 2,
      },
    ],
  };

  const categoryChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "right",
        labels: { color: "#fff" },
      },
      title: {
        display: true,
        text: "Stock by Category (No. of Products)",
        color: "#fff",
        font: { size: 20 },
      },
    },
  };

  const barChartData = {
    labels: ["Total Revenue", "Total Inventory Value"],
    datasets: [
      {
        label: "Financial Overview (₹)",
        data: [totalRevenue, totalInventoryValue],
        backgroundColor: ["#4ade80", "#22d3ee"],
        borderRadius: 10,
      },
    ],
  };

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: "#fff" } },
      title: {
        display: true,
        text: `Key Metrics (${filter.toUpperCase()})`,
        color: "#fff",
        font: { size: 20 },
      },
    },
    scales: {
      x: { ticks: { color: "#ccc" }, grid: { color: "rgba(255,255,255,0.1)" } },
      y: { ticks: { color: "#ccc" }, grid: { color: "rgba(255,255,255,0.1)" } },
    },
  };

  // --- JSX with Loading and Error Handling ---

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-black via-[#021b21] to-black text-white flex justify-center items-center">
        <h1 className="text-3xl text-cyan-400">Loading Report...</h1>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-black via-[#021b21] to-black text-white flex justify-center items-center">
        <div className="p-6 bg-red-900/40 border border-red-500 rounded-lg text-red-300 text-center font-medium">
          <h1 className="text-2xl mb-4">Error Fetching Report</h1>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-[#021b21] to-black text-white font-sans">
      {/* 🔹 Navbar */}
      <nav className="fixed top-0 w-full z-50 flex items-center justify-between px-6 py-4 bg-black/80 backdrop-blur-md border-b border-gray-800 shadow-lg">
        <div className="flex items-center space-x-3">
          <img src={LogoImg} alt="Logo" className="h-14 w-32 object-contain" />
        </div>
        <ul className="flex items-center space-x-8 text-lg font-medium">
          <li>
            <Link to="/home" className="hover:text-cyan-400">
              Home
            </Link>
          </li>
        
        </ul>
      </nav>

      {/* 🔹 Header */}
      <div className="pt-32 text-center mb-12">
        <h1 className="text-5xl font-bold mb-4 text-cyan-300 drop-shadow-[0_0_10px_cyan]">
          Business Performance Report
        </h1>
        <p className="text-gray-400">
          Offline overview of revenue, expenses, and profit
        </p>
      </div>

      {/* 🔹 Filters */}
      <div className="flex justify-center space-x-4 mb-10">
        {["day", "week", "month", "year"].map((range) => (
          <button
            key={range}
            onClick={() => setFilter(range)}
            className={`px-6 py-2 rounded-full font-semibold ${
              filter === range
                ? "bg-cyan-500 text-black"
                : "bg-gray-800 text-gray-300 hover:bg-gray-700"
            }`}
          >
            {range.charAt(0).toUpperCase() + range.slice(1)}
          </button>
        ))}
      </div>

      {/* 🔹 Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6 max-w-6xl mx-auto mb-6">
        <div className="p-6 bg-gray-900 border border-gray-700 rounded-xl text-center shadow-lg">
          <h2 className="text-gray-400 mb-2">Total Revenue</h2>
          <p className="text-3xl font-bold text-green-400">
            ₹{totalRevenue.toFixed(2)}
          </p>
        </div>
        <div className="p-6 bg-gray-900 border border-gray-700 rounded-xl text-center shadow-lg">
          <h2 className="text-gray-400 mb-2">Low Stock Items</h2>
          <p className="text-3xl font-bold text-yellow-400">
            {lowStockProducts}
          </p>
        </div>
      </div>

      {/* 🔹 Inventory & Supplier Insights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto mb-12">
        <div className="p-6 bg-gray-900 border border-gray-700 rounded-xl text-center shadow-lg col-span-2">
          <h2 className="text-gray-400 mb-2">Total Inventory Value (Cost)</h2>
          <p className="text-3xl font-bold text-cyan-400">
            ₹{totalInventoryValue.toFixed(2)}
          </p>
        </div>
        <div className="p-6 bg-gray-900 border border-gray-700 rounded-xl text-center shadow-lg">
          <h2 className="text-gray-400 mb-2">Active Suppliers</h2>
          <p className="text-3xl font-bold text-white">{totalSuppliers}</p>
        </div>
        <div className="p-6 bg-gray-900 border border-gray-700 rounded-xl text-center shadow-lg">
          <h2 className="text-gray-400 mb-2">Amount Due to Suppliers</h2>
          <p
            className={`text-3xl font-bold ${
              totalAmountDue > 0 ? "text-orange-400" : "text-green-400"
            }`}
          >
            ₹{totalAmountDue.toFixed(2)}
          </p>
        </div>
      </div>

      {/* === NEW: Category Doughnut Chart === */}
      <div className="max-w-4xl mx-auto bg-gray-900 p-6 rounded-xl border border-gray-700 shadow-2xl mb-12">
        <div className="relative h-[400px] w-full">
          <Doughnut data={categoryChartData} options={categoryChartOptions} />
        </div>
      </div>

      {/* 🔹 Key Metrics Bar Chart */}
      <div className="max-w-4xl mx-auto bg-gray-900 p-6 rounded-xl border border-gray-700 shadow-2xl">
        <div className="relative h-[400px] w-full">
          <Bar data={barChartData} options={barChartOptions} />
        </div>
      </div>
      
      <NavigationButtons />

      <footer className="text-center text-gray-500 mt-12 pb-6">
        © 2025 Spenza | Local Analytics Dashboard
      </footer>
    </div>
  );
}