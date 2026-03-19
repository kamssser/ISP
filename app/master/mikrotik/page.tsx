import React from 'react';
import { Router, Construction } from 'lucide-react';

export default function MikrotikMasterPage() {
    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight uppercase italic relative inline-block">
                        Master <span className="text-purple-500">Mikrotik</span>
                        <div className="absolute -bottom-2 left-0 w-1/3 h-1 bg-purple-500 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.5)]"></div>
                    </h1>
                    <p className="text-slate-400 font-bold tracking-widest uppercase text-xs mt-2">Network Gateway Configuration</p>
                </div>
            </div>

            <div className="glass-card p-12 rounded-[2rem] border-purple-500/10 flex flex-col items-center justify-center text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-purple-600/10 rounded-full blur-[80px] -mr-32 -mt-32 pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-600/10 rounded-full blur-[80px] -ml-32 -mb-32 pointer-events-none" />

                <div className="relative z-10">
                    <div className="w-24 h-24 bg-purple-500/10 rounded-3xl flex items-center justify-center mb-6 mx-auto border border-purple-500/20 shadow-[0_0_30px_rgba(168,85,247,0.2)]">
                        <Router size={48} className="text-purple-400" />
                    </div>
                    <h2 className="text-2xl font-black text-white uppercase italic tracking-wider mb-2">Protocol <span className="text-purple-500">Initializing</span></h2>
                    <p className="text-slate-500 font-bold tracking-widest uppercase text-xs max-w-md mx-auto leading-relaxed">
                        This module is currently under development. The Mikrotik integration interface will be deployed in the next update cycle.
                    </p>
                    <div className="mt-8 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/5 text-[10px] font-black pointer-events-none text-slate-400 uppercase tracking-widest">
                        <Construction size={14} />
                        Status: Development
                    </div>
                </div>
            </div>
        </div>
    );
}
