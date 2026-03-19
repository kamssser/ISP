"use client";

import { useState, useEffect } from "react";
import { Search, Clock, AlertCircle, Phone, MapPin, AlertTriangle, AlertOctagon, Activity } from "lucide-react";
import Pagination from "@/components/Pagination";

interface Installation {
    id: number;
    custom_id?: string;
    full_name: string;
    address: string;
    city: string;
    phone_number: string;
    status: string;
    status_reason?: string;
    technician_id?: number;
    package_plan: { name: string };
    coordinates?: string;
    created_at: string;
    technician?: { name: string };
}

export default function TechnicianStatusPage() {
    const [jobs, setJobs] = useState<Installation[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    const API_URL = "http://localhost:8000";

    useEffect(() => {
        fetchJobs();
    }, []);

    const fetchJobs = async () => {
        try {
            const res = await fetch(`${API_URL}/installations`);
            if (res.ok) {
                const data = await res.json();
                // Filter Pending and Problem jobs
                const filtered = data.filter((item: Installation) =>
                    item.status === "Pending" || item.status === "Problem"
                );
                setJobs(filtered);
            }
        } catch (error) {
            console.error("Failed to fetch jobs", error);
        } finally {
            setLoading(false);
        }
    };

    const openWhatsApp = (phone: string) => {
        let formatted = phone.replace(/\D/g, '');
        if (formatted.startsWith('0')) {
            formatted = '62' + formatted.slice(1);
        }
        window.open(`https://wa.me/${formatted}`, '_blank');
    };

    const filteredJobs = jobs.filter(item => {
        return (
            item.custom_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.address.toLowerCase().includes(searchTerm.toLowerCase())
        );
    });

    // Pagination Logic
    const totalPages = Math.ceil(filteredJobs.length / rowsPerPage);
    const currentJobs = filteredJobs.slice(
        (currentPage - 1) * rowsPerPage,
        currentPage * rowsPerPage
    );

    // Reset to page 1 when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, rowsPerPage]);

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight uppercase italic relative inline-block">
                        Status <span className="text-purple-500">Monitor</span>
                        <div className="absolute -bottom-2 left-0 w-1/3 h-1 bg-purple-500 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.5)]"></div>
                    </h1>
                    <p className="text-slate-400 font-bold tracking-widest uppercase text-xs mt-2">Real-time issue tracking & pending ops.</p>
                </div>

                {/* Search */}
                <div className="relative w-full md:w-72 group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="text-slate-500 group-focus-within:text-purple-400 transition-colors" size={18} />
                    </div>
                    <input
                        type="text"
                        placeholder="Search issues..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all text-white placeholder-slate-500 font-medium text-sm"
                    />
                </div>
            </div>

            <div className="bg-black/20 p-4 rounded-2xl border border-white/5">
                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                    rowsPerPage={rowsPerPage}
                    onRowsPerPageChange={setRowsPerPage}
                    totalItems={filteredJobs.length}
                />
            </div>

            <div className="grid gap-4">
                {loading ? (
                    <div className="text-center py-20 text-slate-500 font-bold uppercase tracking-widest animate-pulse flex flex-col items-center gap-4">
                        <Activity className="mx-auto text-purple-500 animate-spin" size={40} />
                        Scanning protocols...
                    </div>
                ) : currentJobs.length > 0 ? (
                    currentJobs.map((item) => (
                        <div key={item.id} className="glass-card p-6 rounded-[2rem] border border-white/5 hover:bg-white/5 transition-all group relative overflow-hidden">
                            <div className={`absolute top-0 left-0 w-1.5 h-full ${item.status === 'Problem' ? 'bg-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.6)]' : 'bg-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.6)]'}`}></div>

                            <div className="flex flex-col md:flex-row justify-between gap-6 pl-4">
                                <div className="space-y-4 flex-1">
                                    <div className="flex items-center gap-3 flex-wrap">
                                        <span className={`font-mono text-xs font-black px-2 py-1 rounded border uppercase tracking-wider ${item.status === 'Problem' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'}`}>
                                            {item.custom_id || `#${item.id}`}
                                        </span>
                                        <h3 className="font-black text-white text-lg tracking-tight group-hover:text-purple-400 transition-colors">{item.full_name}</h3>
                                        <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border shadow-lg ${item.status === 'Problem'
                                            ? 'bg-rose-500/10 text-rose-400 border-rose-500/20 shadow-rose-500/10'
                                            : 'bg-amber-500/10 text-amber-400 border-amber-500/20 shadow-amber-500/10'
                                            }`}>
                                            {item.status}
                                        </span>
                                    </div>

                                    <div className="flex flex-wrap gap-6 text-xs font-medium text-slate-400">
                                        <div className="flex items-center gap-2">
                                            <MapPin size={14} className="text-slate-500" />
                                            <span className="text-slate-300 font-bold uppercase tracking-wide">{item.address}, {item.city}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Clock size={14} className="text-slate-500" />
                                            <span className="text-slate-300 font-mono">{new Date(item.created_at).toLocaleDateString()}</span>
                                        </div>
                                        {item.technician && (
                                            <div className="flex items-center gap-2 bg-indigo-500/10 px-2 py-1 rounded border border-indigo-500/20">
                                                <span className="text-indigo-400 uppercase tracking-wide text-[10px] font-black">Tech</span>
                                                <span className="font-bold text-indigo-300">{item.technician.name}</span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Reason Section */}
                                    <div className={`mt-4 border rounded-2xl p-5 relative overflow-hidden backdrop-blur-md ${item.status === 'Problem' ? 'bg-rose-500/5 border-rose-500/10' : 'bg-amber-500/5 border-amber-500/10'
                                        }`}>
                                        <div className="flex items-start gap-4 relative z-10">
                                            {item.status === 'Problem' ? <AlertOctagon size={24} className="text-rose-500 shrink-0 mt-0.5 drop-shadow-[0_0_10px_rgba(244,63,94,0.4)]" /> : <AlertTriangle size={24} className="text-amber-500 shrink-0 mt-0.5 drop-shadow-[0_0_10px_rgba(245,158,11,0.4)]" />}

                                            <div>
                                                <span className={`text-[10px] font-black uppercase tracking-widest mb-1.5 block ${item.status === 'Problem' ? 'text-rose-400' : 'text-amber-400'
                                                    }`}>
                                                    System Diagnostic Log
                                                </span>
                                                <p className="text-sm text-slate-300 leading-relaxed font-medium">
                                                    {item.status_reason || "No specific diagnostics provided."}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-row md:flex-col gap-3 shrink-0 md:justify-center md:border-l md:border-white/5 md:pl-8">
                                    <button
                                        onClick={() => openWhatsApp(item.phone_number)}
                                        className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-4 bg-green-600 hover:bg-green-500 text-white rounded-xl shadow-[0_0_20px_rgba(22,163,74,0.3)] hover:shadow-[0_0_30px_rgba(22,163,74,0.5)] transition-all font-black text-xs uppercase tracking-wider"
                                    >
                                        <Phone size={18} /> Contact
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-20 glass-card rounded-[2rem] border border-white/5 flex flex-col items-center justify-center">
                        <div className="inline-flex p-6 rounded-full bg-emerald-500/10 text-emerald-500 mb-6 border border-emerald-500/20 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                            <Clock size={48} />
                        </div>
                        <h3 className="text-2xl font-black text-white mb-2 uppercase italic tracking-tight">Systems Nominal</h3>
                        <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">No pending operations or active alerts.</p>
                    </div>
                )}
            </div>
        </div>
    );
}

