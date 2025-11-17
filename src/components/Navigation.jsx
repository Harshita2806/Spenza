import React, { useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

// Custom Icons for Prev/Next buttons
const ArrowLeftIcon = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24"
        viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m15 18-6-6 6-6" />
    </svg>
);

const ArrowRightIcon = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24"
        viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m9 18 6-6-6-6" />
    </svg>
);

// Page Flow Ordering
const pageOrder = [
    { path: '/stock', name: 'Stock' },
    { path: '/supplier', name: 'Suppliers' },
    { path: '/report', name: 'Reports' },
    { path: '/invoice', name: 'Invoices' },
    { path: '/saved', name: 'Saved' },
];

// Main Component
export function NavigationButtons() {
    const navigate = useNavigate();
    const location = useLocation();

    const currentIndex = useMemo(() => {
        const currentPath = location.pathname.replace(/\/$/, '');
        return pageOrder.findIndex(p => p.path === currentPath);
    }, [location.pathname]);

    // If path is not in your core list → hide buttons
    if (currentIndex === -1) return null;

    const prevPage =
        pageOrder[(currentIndex - 1 + pageOrder.length) % pageOrder.length];
    const nextPage =
        pageOrder[(currentIndex + 1) % pageOrder.length];

    const handleNavigate = (path) => navigate(path);

    // Glassmorphism button styles
    const baseClasses =
        "p-3 rounded-full shadow-xl border border-white/20 backdrop-blur-xl " +
        "bg-white/10 text-white transition-all duration-300 " +
        "hover:scale-110 hover:shadow-[0_0_20px_rgba(255,255,255,0.3)]";

    const prevClasses = `${baseClasses}`;
    const nextClasses = `${baseClasses}`;

    return (
        <div className="fixed top-1/2 right-4 -translate-y-1/2 z-50 
        flex flex-col items-center space-y-5">

            {/* Previous Button (UP) */}
            <button
                onClick={() => handleNavigate(prevPage.path)}
                className={prevClasses}
                title={`Previous: ${prevPage.name}`}
            >
                <ArrowLeftIcon className="w-5 h-5 rotate-90" />
            </button>

            {/* Next Button (DOWN) */}
            <button
                onClick={() => handleNavigate(nextPage.path)}
                className={nextClasses}
                title={`Next: ${nextPage.name}`}
            >
                <ArrowRightIcon className="w-5 h-5 rotate-90" />
            </button>


        </div>
    );
}
