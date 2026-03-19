"use client";

import { Search, Bell, HelpCircle, User, Menu } from "lucide-react";
import { useUI } from "@/context/UIContext";

export function Header() {
    const { toggleSidebar } = useUI();

    return (
        <header className="h-16 glass-header flex items-center justify-between px-6 lg:px-8 border-white/[0.05]">
            {/* Sidebar Toggle & Search Bar */}
            <div className="flex-1 flex items-center gap-4 max-w-2xl">
                <button
                    onClick={toggleSidebar}
                    className="lg:hidden p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-all border border-white/5 hover:border-purple-500/30 hover:shadow-[0_0_15px_rgba(168,85,247,0.2)] group"
                >
                    <Menu size={20} className="group-hover:text-purple-400 transition-colors" />
                </button>
                <div className="relative group flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-purple-400 transition-colors" size={20} />
                    <input
                        type="text"
                        placeholder="Search assets, records, status..."
                        className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/5 rounded-xl focus:bg-white/[0.08] focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/30 text-slate-200 placeholder-slate-500 outline-none transition-all"
                    />
                </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-4 ml-4">
                <button className="p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-full transition-all">
                    <HelpCircle size={20} />
                </button>
                <button className="p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-full transition-all relative">
                    <Bell size={20} />
                    <span className="absolute top-2 right-2 w-2 h-2 bg-blue-500 rounded-full border-2 border-[#020617]" />
                </button>
                <div className="h-9 w-9 bg-blue-500/10 border border-blue-500/20 rounded-full flex items-center justify-center text-blue-400 font-bold cursor-pointer hover:bg-blue-500/20 transition-all shadow-[0_0_15px_rgba(59,130,246,0.2)]">
                    <User size={18} />
                </div>
            </div>
        </header>
    );
}
