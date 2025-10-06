// Header/Nav and main content wrapper
// Imports
import { ReactNode } from "react";

export default function Layout({ children }: { children: ReactNode }) {
    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            <header className="p-4 shadow">
                <div className="container mx-auto">
                    My Notes App
                </div>
            </header>
            <main className="container mx-auto p-4">{children}</main>
        </div>
    );
}