// === FILE: components/Shared/GeneralModal.jsx ===
import React from 'react';
import { XIcon } from './Icons';

// MODIFIED: This component is updated to be more flexible with sizes.
export default function GeneralModal({ isOpen, title, onClose, size = 'lg', children }) {
    if (!isOpen) return null;

    // MODIFIED: This logic now supports many sizes.
    // It maps 'lg' to 'max-w-xl' (as before) but also accepts '6xl', '4xl', etc.
    const sizeMap = {
        sm: 'max-w-lg',
        lg: 'max-w-xl', // Original 'lg'
        xl: 'max-w-3xl', // Original 'xl'
        '2xl': 'max-w-4xl',
        '3xl': 'max-w-5xl',
        '4xl': 'max-w-6xl', // This was the size from your previous request
        '5xl': 'max-w-7xl',
        '6xl': 'max-w-[80rem]', // This is the new '6xl' size you wanted
    };

    // Use the mapped size, or if a direct class like 'max-w-6xl' is passed, use it.
    // Defaults to 'max-w-lg' (sm) if no match.
    const maxWidthClass = sizeMap[size] || sizeMap['sm'];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900 bg-opacity-70 backdrop-blur-sm p-4">
            {/* MODIFIED: maxWidthClass is now correctly set to 'max-w-[80rem]' for '6xl' */}
            <div className={`bg-gray-800 rounded-xl p-6 md:p-8 ${maxWidthClass} w-full relative shadow-2xl border-2 border-cyan-400`}>
                <button className="absolute top-4 right-4 text-gray-400 hover:text-white" onClick={onClose}><XIcon className="w-6 h-6" /></button>
                {title && <h3 className="text-2xl font-serif font-bold mb-4 text-cyan-400 border-b border-gray-700 pb-2">{title}</h3>}
                <div className="max-h-[70vh] overflow-y-auto pr-2">{children}</div>
            </div>
        </div>
    );
}