// === FILE: components/Shared/utils.jsx ===

export const generateId = () => (typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9);


export const getInitialData = (key, defaultValue) => {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : defaultValue;
    } catch (e) {
        console.error('localStorage read error', e);
        return defaultValue;
    }
};


export const saveToLocalStorage = (key, data) => {
    try { localStorage.setItem(key, JSON.stringify(data)); } catch (e) { console.error('localStorage write error', e); }
};


export const INITIAL_SUPPLIERS = [
    { id: generateId(), name: 'Global Tech Parts', contact: '9876543210', email: 'global@tech.com', gst: '27AADCT9999A1Z1' },
    { id: generateId(), name: 'Stationery Hub', contact: '9988776655', email: 'info@stat-hub.in', gst: '09AAACG1234A1Z7' }
];


export const INITIAL_PRODUCTS = [
    { id: generateId(), name: 'Premium Laptop', description: 'High performance business laptop.', category: 'Electronics', quantity: 15, unit: 'Pieces', sellingPrice: 75000, costPrice: 60000, gst: 18, supplierName: 'Global Tech Parts', supplierContact: '9876543210', date: '2025-10-25', isPaid: true, paidAmount: 60000 * 15 * 1.18 },
    { id: generateId(), name: 'A4 Paper Ream', description: '500 sheets of A4 white paper.', category: 'Stationary', quantity: 200, unit: 'Reams', sellingPrice: 500, costPrice: 350, gst: 12, supplierName: 'Stationery Hub', supplierContact: '9988776655', date: '2025-10-20', isPaid: false, paidAmount: 350 * 50 * 1.12 },
    { id: generateId(), name: 'Wireless Mouse', description: 'Ergonomic wireless mouse.', category: 'Electronics', quantity: 50, unit: 'Pieces', sellingPrice: 800, costPrice: 450, gst: 18, supplierName: 'Global Tech Parts', supplierContact: '9876543210', date: '2025-10-28', isPaid: true, paidAmount: 450 * 50 * 1.18 }
];


export const calculateItemCostTotal = (costPrice, gst, quantity) => {
    const cp = parseFloat(costPrice) || 0; const g = parseFloat(gst) || 0; const q = parseInt(quantity) || 0;
    return cp * q * (1 + g / 100);
};

// Function to calculate total amount due to all suppliers for ReportPage
export const calculateTotalAmountDue = (products, suppliers) => {
    let totalDue = 0;
    
    // Group financial data by supplier name
    const supplierFinancials = {};

    products.forEach(p => {
        const costTotal = calculateItemCostTotal(p.costPrice, p.gst, p.quantity);
        const paidAmount = parseFloat(p.paidAmount) || 0;

        if (!supplierFinancials[p.supplierName]) {
            supplierFinancials[p.supplierName] = { totalCost: 0, totalPaid: 0 };
        }
        supplierFinancials[p.supplierName].totalCost += costTotal;
        supplierFinancials[p.supplierName].totalPaid += paidAmount;
    });

    // Calculate total due across all suppliers
    for (const name in supplierFinancials) {
        const { totalCost, totalPaid } = supplierFinancials[name];
        totalDue += (totalCost - totalPaid);
    }
    
    return totalDue;
};

export const calculateItemSellingTotal = (sellingPrice, gst, quantity) => {
    const sp = parseFloat(sellingPrice) || 0; const g = parseFloat(gst) || 0; const q = parseInt(quantity) || 0;
    return sp * q * (1 + g / 100);
};
export const calculatePriceWithGST = (price, gst) => {
    const p = parseFloat(price) || 0; const g = parseFloat(gst) || 0; return p * (1 + g / 100);
};