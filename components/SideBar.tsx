import React, { useState } from 'react';
import Link from 'next/link';

const SideBar: React.FC = () => {

    // Status SideBar
    const [isOpen, setIsOpen] = useState(false);
    // Toggle SideBar
    const toggleSideBar = () => setIsOpen(!isOpen);
    // Closing the SideBar
    const closeSideBar = () => setIsOpen(false);
    
    // Return SideBar
    return (
        <div className="relative">

            {/* Hamburger Menu (Always visible when sidebar is closed) */}
            {!isOpen && (
            <button
                 onClick={toggleSideBar} 
                className="fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-lg hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
            >
            
                {/* 3 Lines */}
                <div className="w-6 h-0.5 bg-slate-700 mb-1"></div>
                <div className="w-6 h-0.5 bg-slate-700 mb-1"></div>
                <div className="w-6 h-0.5 bg-slate-700"></div>
            </button>
            )}

            {/* (Overlay) to close the sidebar */}
            {isOpen && (
                <div
                 className="fixed inset-0 bg-black bg-opacity-50"
                 onClick={closeSideBar}>
                </div>
            )}

            {/* SideBar */}
            <div
            className={`fixed top-0 left-0 h-full w-64 bg-white shadow-lg transform transition-transform duration-300 ${
            isOpen ? "translate-x-0" : "-translate-x-full"
            }`}>
            <div className="p-4 border-b font-bold text-lg flex justify-between items-center">
                <span>📝 Notes App</span>
                <button
                    onClick={closeSideBar}
                    className="text-slate-500 hover:text-slate-700 text-xl"
                >
                    ×
                </button>
            </div>
            <nav className="p-4 space-y-3">
                <Link href="/" className="block hover:text-blue-500 transition-colors">🏠 All Notes</Link>
                <Link href="/notes" className="block hover:text-blue-500 transition-colors">📋 My Notes</Link>
                <Link href="/search" className="block hover:text-blue-500 transition-colors">🔍 Search</Link>
                <Link href="/tags" className="block hover:text-blue-500 transition-colors">🏷️ Tags</Link>
                <Link href="/pokemon" className="block hover:text-blue-500 transition-colors">🎁 Pokemon Collection</Link>
            </nav>
            </div>
        </div>
    );
};

export default SideBar;
