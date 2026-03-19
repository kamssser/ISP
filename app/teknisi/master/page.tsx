"use client";

import { useState, useEffect } from "react";
import { Search, Filter, MapPin, X, Phone, Save, AlertCircle, Loader2, Database, ChevronRight, User } from "lucide-react";
import Toast from "@/components/Toast";
import Pagination from "@/components/Pagination";

interface Installation {
    id: number;
    custom_id?: string;
    full_name: string;
    address: string;
    city: string;
    status: string;
    phone_number: string;
    coordinates?: string;
    package_plan?: { name: string };
    technician?: { name: string };
}

export default function TechnicianMasterPage() {
    const [jobs, setJobs] = useState<Installation[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

    // Modal State
    const [selectedJob, setSelectedJob] = useState<Installation | null>(null);
    const [newStatus, setNewStatus] = useState("");
    const [statusReason, setStatusReason] = useState("");
    const [updating, setUpdating] = useState(false);

    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    const API_URL = "http://localhost:8000";

    const fetchJobs = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${API_URL}/installations`);
            if (res.ok) {
                const data = await res.json();
                setJobs(data);
            }
        } catch (error) {
            console.error("Failed to fetch jobs", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();
    }, []);

    const handleUpdateStatus = async () => {
        if (!selectedJob || !newStatus) return;
        setUpdating(true);

        try {
            const res = await fetch(`${API_URL}/installations/${selectedJob.id}/status`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    status: newStatus,
                    reason: (newStatus === 'Pending' || newStatus === 'Problem') ? statusReason : null
                })
            });

            if (res.ok) {
                setToast({ message: "Status updated (Master Access)", type: "success" });
                setJobs(prev => prev.map(j => j.id === selectedJob.id ? { ...j, status: newStatus } : j));
                setSelectedJob(null);
            } else {
                setToast({ message: "Failed to update status", type: "error" });
            }
        } catch (error) {
            setToast({ message: "Network error", type: "error" });
        } finally {
            setUpdating(false);
        }
    };

    const openWhatsApp = (phone: string) => {
        let formatted = phone.replace(/\D/g, '');
        if (formatted.startsWith('0')) formatted = '62' + formatted.slice(1);
        window.open(`https://wa.me/${formatted}`, '_blank');
    };

    const filteredJobs = jobs.filter(item => {
        const matchesSearch =
            item.custom_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.address.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === "All" || item.status === statusFilter;
        return matchesSearch && matchesStatus;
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
    }, [searchTerm, statusFilter, rowsPerPage]);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Complete': return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.2)]';
            case 'Problem': return 'bg-rose-500/10 text-rose-400 border border-rose-500/20 shadow-[0_0_10px_rgba(244,63,94,0.2)]';
            case 'Pending': return 'bg-amber-500/10 text-amber-400 border border-amber-500/20 shadow-[0_0_10px_rgba(245,158,11,0.2)]';
            case 'Process': return 'bg-purple-500/10 text-purple-400 border border-purple-500/20 shadow-[0_0_10px_rgba(147,51,234,0.2)]';
            default: return 'bg-slate-500/10 text-slate-400 border border-slate-500/20';
        }
    };

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 relative">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight uppercase italic relative inline-block">
                        Master <span className="text-purple-500">Data</span>
                        <div className="absolute -bottom-2 left-0 w-1/3 h-1 bg-purple-500 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.5)]"></div>
                    </h1>
                    <p className="text-slate-400 font-bold tracking-widest uppercase text-xs mt-2">Full management of installation jobs & status resets.</p>
                </div>
                {/* Decorative Blur */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 rounded-full blur-[80px] -mr-32 -mt-32 pointer-events-none"></div>
            </div>

            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1 group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="text-slate-500 group-focus-within:text-purple-400 transition-colors" size={18} />
                    </div>
                    <input
                        type="text"
                        placeholder="Search master list..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all text-white placeholder-slate-500 font-medium text-sm"
                    />
                </div>
                <div className="relative min-w-[200px] group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Filter className="text-slate-500 group-focus-within:text-purple-400 transition-colors" size={18} />
                    </div>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="w-full pl-10 pr-8 py-3 bg-purple-600 hover:bg-purple-500 text-white border-0 rounded-xl outline-none transition-all text-sm font-bold shadow-[0_0_20px_rgba(147,51,234,0.3)] hover:shadow-[0_0_25px_rgba(147,51,234,0.5)] cursor-pointer appearance-none"
                    >
                        <option className="bg-slate-900" value="All">All Status</option>
                        <option className="bg-slate-900" value="Process">Process</option>
                        <option className="bg-slate-900" value="Pending">Pending</option>
                        <option className="bg-slate-900" value="Problem">Problem</option>
                        <option className="bg-slate-900" value="Complete">Complete</option>
                    </select>
                    <ChevronRight className="absolute right-4 top-1/2 -translate-y-1/2 text-white pointer-events-none rotate-90" size={16} />
                </div>
            </div>

            {/* Job List */}
            <div className="glass-card rounded-[2rem] border border-white/5 overflow-hidden relative shadow-[0_0_40px_rgba(0,0,0,0.3)]">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-black/40 border-b border-white/5">
                            <tr>
                                <th className="px-6 py-5 font-black text-slate-500 uppercase tracking-widest text-[10px]">User ID</th>
                                <th className="px-6 py-5 font-black text-slate-500 uppercase tracking-widest text-[10px]">Customer</th>
                                <th className="px-6 py-5 font-black text-slate-500 uppercase tracking-widest text-[10px]">Technician</th>
                                <th className="px-6 py-5 font-black text-slate-500 uppercase tracking-widest text-[10px]">Status</th>
                                <th className="px-6 py-5 font-black text-slate-500 uppercase tracking-widest text-[10px] text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                                        <Loader2 className="animate-spin mx-auto mb-2 text-purple-500" size={32} />
                                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Loading master data...</span>
                                    </td>
                                </tr>
                            ) : currentJobs.length > 0 ? (
                                currentJobs.map((item) => (
                                    <tr key={item.id} className="group hover:bg-purple-500/5 transition-colors">
                                        <td className="px-6 py-5">
                                            <div className="font-mono text-purple-400 font-bold tracking-wider group-hover:text-purple-300 transition-colors shadow-[0_0_10px_rgba(168,85,247,0)] group-hover:shadow-[0_0_10px_rgba(168,85,247,0.3)] bg-purple-500/10 px-2 py-1 rounded inline-block text-xs">
                                                {item.custom_id || `#${item.id}`}
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="font-bold text-white group-hover:text-purple-400 transition-colors text-sm">{item.full_name}</div>
                                            <div className="text-[10px] text-slate-500 truncate max-w-[200px] flex items-center gap-1 mt-1 font-bold uppercase tracking-wide">
                                                <MapPin size={10} /> {item.address}
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 font-medium text-slate-400 flex items-center gap-3">
                                            {item.technician ? (
                                                <>
                                                    <div className="w-8 h-8 rounded-lg bg-slate-800 border border-white/10 flex items-center justify-center text-xs font-black text-white shadow-inner">
                                                        {item.technician.name.charAt(0)}
                                                    </div>
                                                    <span className="text-xs font-bold text-slate-300">{item.technician.name}</span>
                                                </>
                                            ) : (
                                                <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider bg-slate-800/50 px-2 py-1 rounded">Unassigned</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className={`inline-flex items-center px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wide ${getStatusColor(item.status)}`}>
                                                {item.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5 text-right">
                                            <button
                                                onClick={() => {
                                                    setSelectedJob(item);
                                                    setNewStatus(item.status);
                                                    setStatusReason("");
                                                }}
                                                className="px-4 py-2 bg-white/5 hover:bg-purple-600 border border-white/10 hover:border-purple-500 text-slate-300 hover:text-white rounded-xl text-[10px] font-black transition-all shadow-[0_0_15px_rgba(0,0,0,0.5)] hover:shadow-[0_0_20px_rgba(168,85,247,0.4)] uppercase tracking-wider group-hover:bg-white/10"
                                            >
                                                Manage
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="px-6 py-20 text-center text-slate-500 italic">
                                        <Database size={40} className="mx-auto mb-4 opacity-20" />
                                        <p className="font-black uppercase tracking-widest text-xs">No records found</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="px-6 py-4 border-t border-white/5 bg-black/20">
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={setCurrentPage}
                        rowsPerPage={rowsPerPage}
                        onRowsPerPageChange={setRowsPerPage}
                        totalItems={filteredJobs.length}
                    />
                </div>
            </div>

            {/* Manage Modal */}
            {selectedJob && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="glass-card rounded-[2rem] border border-purple-500/20 shadow-[0_0_60px_rgba(168,85,247,0.2)] w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200 relative">
                        {/* Decorative Gradient Line */}
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-fuchsia-500 to-purple-500"></div>

                        <div className="flex items-center justify-between px-8 py-6 border-b border-white/10 bg-black/40">
                            <div>
                                <h2 className="text-lg font-black text-white uppercase italic tracking-wider">Master <span className="text-purple-500">Override</span></h2>
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Force Status Update</p>
                            </div>
                            <button onClick={() => setSelectedJob(null)} className="p-2 text-slate-500 hover:text-white hover:bg-white/10 rounded-full transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-8 space-y-6 bg-slate-900/40">
                            <div className="bg-purple-500/5 p-6 rounded-2xl border border-purple-500/10 relative overflow-hidden group">
                                <div className="absolute -right-6 -top-6 text-purple-500/5 rotate-12 group-hover:rotate-0 transition-transform duration-500">
                                    <Database size={100} />
                                </div>
                                <div className="flex justify-between items-start mb-2 relative z-10">
                                    <h3 className="font-black text-white text-lg tracking-tight">{selectedJob.full_name}</h3>
                                    <span className="font-mono text-purple-400 text-[10px] font-bold bg-purple-500/10 px-2 py-1 rounded border border-purple-500/20 shadow-[0_0_10px_rgba(168,85,247,0.2)]">{selectedJob.custom_id}</span>
                                </div>

                                <p className="text-xs text-purple-300/80 mb-6 tracking-wide font-medium relative z-10 uppercase">
                                    {selectedJob.package_plan?.name} • <span className="text-slate-400">{selectedJob.technician?.name || "Unassigned"}</span>
                                </p>

                                <div className="flex gap-2 relative z-10">
                                    <button onClick={() => openWhatsApp(selectedJob.phone_number)} className="flex-1 px-3 py-3 bg-white/5 hover:bg-green-500/10 text-slate-300 hover:text-green-400 border border-white/10 hover:border-green-500/20 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all">
                                        <Phone size={14} /> WhatsApp
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] font-black text-slate-500 mb-2 uppercase tracking-widest ml-1">Override Status</label>
                                <div className="relative">
                                    <select
                                        value={newStatus}
                                        onChange={(e) => setNewStatus(e.target.value)}
                                        className="w-full px-5 py-4 bg-black/40 border border-white/10 rounded-xl focus:bg-black/60 focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 outline-none appearance-none cursor-pointer text-white font-bold text-sm transition-all"
                                    >
                                        <option className="bg-slate-900" value="Process">Process (Reset)</option>
                                        <option className="bg-slate-900" value="Pending">Pending</option>
                                        <option className="bg-slate-900" value="Problem">Problem</option>
                                        <option className="bg-slate-900" value="Complete">Complete (Locked)</option>
                                    </select>
                                    <ChevronRight className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none rotate-90" size={16} />
                                </div>

                                {(newStatus === 'Pending' || newStatus === 'Problem') && (
                                    <div className="mt-4 animate-in fade-in slide-in-from-top-2 duration-300">
                                        <label className="block text-[10px] font-black text-slate-500 mb-2 uppercase tracking-widest ml-1">Override Reason</label>
                                        <textarea
                                            value={statusReason}
                                            onChange={(e) => setStatusReason(e.target.value)}
                                            className="w-full px-5 py-4 bg-black/40 border border-white/10 rounded-xl h-24 resize-none focus:bg-black/60 focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 outline-none text-white placeholder-slate-600 text-sm font-medium"
                                            placeholder="Please describe the reason for this manual override..."
                                        />
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="px-8 py-6 border-t border-white/10 bg-black/40 flex justify-end gap-3">
                            <button onClick={() => setSelectedJob(null)} className="px-5 py-3 text-slate-400 hover:text-white font-bold text-xs uppercase tracking-wider transition-colors hover:bg-white/5 rounded-xl">Cancel</button>
                            <button
                                onClick={handleUpdateStatus}
                                disabled={updating}
                                className="px-6 py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold flex items-center gap-2 transition-all shadow-[0_0_20px_rgba(168,85,247,0.3)] hover:shadow-[0_0_30px_rgba(168,85,247,0.5)] uppercase tracking-wider text-xs"
                            >
                                {updating ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
                                Apply Override
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

