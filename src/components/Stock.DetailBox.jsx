// === FILE: components/Stock.DetailBox.jsx ===
import React from 'react';
export default function DetailBox({ label, value, colSpan = 'col-span-1', highlight = false, bgColor = 'bg-gray-700' }) {
    return (
        <div className={`${colSpan} ${bgColor} p-3 rounded-lg shadow`}>
            <p className="text-xs uppercase tracking-wider text-gray-400">{label}</p>
            <p className={`mt-1 text-base ${highlight ? 'text-lg font-semibold text-white' : 'text-gray-200'}`}>{value}</p>
        </div>
    );
}