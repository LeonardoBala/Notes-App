import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { supabase } from '../lib/supabaseClient';

const SideBar: React.FC = () => {
    const router = useRouter();

    // Status SideBar
    const [isOpen, setIsOpen] = useState(false);
    // Toggle SideBar
    const toggleSideBar = () => setIsOpen(!isOpen);
    // Closing the SideBar
    const closeSideBar = () => setIsOpen(false);

    // Logout function
    const handleLogout = async () => {
        try {
            await supabase.auth.signOut();
            router.push("/login");
        } catch (error) {
            console.error('Error logging out:', error);
        }
    };
    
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
                <div className="w-6 h-1 bg-slate-700 mb-1"></div>
                <div className="w-6 h-1 bg-slate-700 mb-1"></div>
                <div className="w-6 h-1 bg-slate-700 mb-1"></div>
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
                  <Link href="/profile" className="block hover:text-blue-500 transition-colors">👤 Profile</Link>
                  
                  {/* Logout Button */}
                  <button
                      onClick={handleLogout}
                      className="w-full text-left hover:text-red-500 transition-colors flex items-center gap-2 py-2 px-1 rounded hover:bg-red-50"
                  >
                      <span>🚪</span>
                      <span>Logout</span>
                  </button>
              </nav>
            </div>
        </div>
    );
};

export default SideBar;
