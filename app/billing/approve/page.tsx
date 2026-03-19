"use client";

import { useState, useEffect } from "react";
import { Search, MapPin, User, CheckCircle, X, Wrench, Calendar, Ruler, Router, Briefcase, ChevronRight } from "lucide-react";
import Toast from "@/components/Toast";
import Pagination from "@/components/Pagination";

interface Installation {
    id: number;
    custom_id?: string;
    full_name: string;
    address: string;
    city: string;
    package_plan_id: number;
    status: string;
    coordinates?: string;
    installation_date: string;
}

interface Technician {
    id: number;
    name: string;
    status: string;
    job_count?: number; // Assume backend returns active job count
}

export default function ApproveJobPage() {
    const [verifiedInstallations, setVerifiedInstallations] = useState<Installation[]>([]);
    const [technicians, setTechnicians] = useState<Technician[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

    // Modal State
    const [selectedInstallation, setSelectedInstallation] = useState<Installation | null>(null);
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const [selectedTechnician, setSelectedTechnician] = useState<number | null>(null);

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(6);

    const API_URL = "http://localhost:8000";

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [instRes, techRes] = await Promise.all([
                fetch(`${API_URL}/installations?status=Verified`),
                fetch(`${API_URL}/technicians`)
            ]);

            if (instRes.ok) setVerifiedInstallations(await instRes.json());
            if (techRes.ok) setTechnicians(await techRes.json());
        } catch (error) {
            console.error("Failed to fetch data", error);
            setToast({ message: "Failed to load data", type: "error" });
        } finally {
            setLoading(false);
        }
    };

    const handleAssign = async () => {
        if (!selectedInstallation || !selectedTechnician) return;

        try {
            const res = await fetch(`${API_URL}/assign-job`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    installation_id: selectedInstallation.id,
                    technician_id: selectedTechnician
                })
            });

            if (res.ok) {
                setToast({ message: "Technician assigned successfully!", type: "success" });
                setVerifiedInstallations(prev => prev.filter(i => i.id !== selectedInstallation.id));
                setIsAssignModalOpen(false);
                setSelectedInstallation(null);
                setSelectedTechnician(null);
            } else {
                setToast({ message: "Failed to assign technician.", type: "error" });
            }
        } catch (error) {
            setToast({ message: "Network error.", type: "error" });
        }
    };

    const openAssignModal = (installation: Installation) => {
        setSelectedInstallation(installation);
        setIsAssignModalOpen(true);
    };

    // Filter Logic
    const filtereddata = verifiedInstallations.filter(item =>
        item.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.custom_id?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Pagination
    const totalPages = Math.ceil(filtereddata.length / rowsPerPage);
    const currentData = filtereddata.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

    return (
        <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

            <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight uppercase italic relative inline-block">
                        Job <span className="text-purple-500">Approval</span>
                        <div className="absolute -bottom-2 left-0 w-1/3 h-1 bg-purple-500 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.5)]"></div>
                    </h1>
                    <p className="text-slate-400 font-bold tracking-widest uppercase text-xs mt-2">Assign technicians to verified installations.</p>
                </div>

                <div className="relative flex-1 md:max-w-xs">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="text-slate-500" size={18} />
                    </div>
                    <input
                        type="text"
                        placeholder="Search Verified Installations..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all text-white placeholder-slate-500 font-medium"
                    />
                </div>
            </div>

            {loading ? (
                <div className="text-center py-20 text-slate-500 font-medium animate-pulse">Loading verified jobs...</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {currentData.length > 0 ? (
                        currentData.map((item) => (
                            <div key={item.id} className="glass-card rounded-2xl border border-white/10 hover:border-purple-500/30 transition-all duration-300 group hover:shadow-[0_0_30px_rgba(168,85,247,0.1)] relative overflow-hidden flex flex-col">
                                <div className="absolute top-0 right-0 p-4 opacity-50 group-hover:opacity-100 transition-opacity">
                                    <CheckCircle size={80} className="text-emerald-500/5 -mr-4 -mt-4" />
                                </div>

                                <div className="p-6 flex-1 space-y-4 relative z-10">
                                    <div className="flex justify-between items-start">
                                        <span className="font-mono text-purple-400 text-xs font-bold bg-purple-500/10 px-2 py-1 rounded border border-purple-500/20 shadow-[0_0_10px_rgba(168,85,247,0.1)]">
                                            {item.custom_id || `#${item.id}`}
                                        </span>
                                        <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/20">
                                            Verified
                                        </span>
                                    </div>

                                    <div>
                                        <h3 className="text-lg font-bold text-white group-hover:text-purple-400 transition-colors line-clamp-1">{item.full_name}</h3>
                                        <div className="flex items-center gap-1.5 text-slate-400 text-xs mt-1">
                                            <MapPin size={12} />
                                            <span className="line-clamp-1">{item.address}, {item.city}</span>
                                        </div>
                                    </div>

                                    <div className="pt-4 border-t border-white/5 grid grid-cols-2 gap-4">
                                        <div>
                                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Date</p>
                                            <p className="text-sm text-slate-300 font-medium flex items-center gap-1.5 mt-1">
                                                <Calendar size={12} className="text-purple-500" />
                                                {new Date(item.installation_date).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Coordinates</p>
                                            {item.coordinates ? (
                                                <a
                                                    href={`https://www.google.com/maps?q=${item.coordinates}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="text-sm text-purple-400 hover:text-purple-300 hover:underline font-bold flex items-center gap-1 mt-1 cursor-pointer"
                                                >
                                                    <MapPin size={12} /> View Map
                                                </a>
                                            ) : <span className="text-slate-600 text-xs italic">N/A</span>}
                                        </div>
                                    </div>
                                </div>

                                <div className="px-6 py-4 bg-black/20 border-t border-white/10">
                                    <button
                                        onClick={() => openAssignModal(item)}
                                        className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold transition-all shadow-[0_0_15px_rgba(147,51,234,0.3)] hover:shadow-[0_0_25px_rgba(147,51,234,0.5)] uppercase tracking-wider text-xs flex items-center justify-center gap-2"
                                    >
                                        Assign Technician <ChevronRight size={14} />
                                    </button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="col-span-full text-center py-16 glass-card rounded-2xl border border-white/10 border-dashed">
                            <p className="text-slate-500 italic font-medium">No verified installations waiting for approval.</p>
                        </div>
                    )}
                </div>
            )}

            {!loading && filtereddata.length > 0 && (
                <div className="mt-8">
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={setCurrentPage}
                        rowsPerPage={rowsPerPage}
                        onRowsPerPageChange={setRowsPerPage}
                        totalItems={filtereddata.length}
                    />
                </div>
            )}

            {/* Assign Modal */}
            {isAssignModalOpen && selectedInstallation && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="glass-card rounded-2xl border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200 relative">
                        <div className="absolute top-0 right-0 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>

                        <div className="flex items-center justify-between px-8 py-6 border-b border-white/10 bg-black/20">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-purple-500/10 text-purple-400 rounded-lg border border-purple-500/20">
                                    <Wrench size={20} />
                                </div>
                                <h2 className="text-xl font-black text-white uppercase italic tracking-wider">Assign Job</h2>
                            </div>
                            <button onClick={() => setIsAssignModalOpen(false)} className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-8 space-y-6">
                            <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-3">
                                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-white/5 pb-2 mb-2">Job Details</h3>
                                <p className="flex justify-between text-sm"><span className="text-slate-500 font-medium">Customer:</span> <span className="font-bold text-white">{selectedInstallation.full_name}</span></p>
                                <p className="flex justify-between text-sm"><span className="text-slate-500 font-medium">Address:</span> <span className="text-slate-300 text-right max-w-[60%] truncate">{selectedInstallation.address}</span></p>
                            </div>

                            <div className="space-y-4">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Select Technician</label>
                                <div className="grid grid-cols-1 gap-3 max-h-[240px] overflow-y-auto pr-2 custom-scrollbar">
                                    {technicians.map((tech) => (
                                        <div
                                            key={tech.id}
                                            onClick={() => setSelectedTechnician(tech.id)}
                                            className={`p-3 rounded-xl border cursor-pointer flex items-center justify-between transition-all group ${selectedTechnician === tech.id
                                                    ? "bg-purple-500/20 border-purple-500 text-white shadow-[0_0_15px_rgba(168,85,247,0.2)]"
                                                    : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:border-white/20"
                                                }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${selectedTechnician === tech.id ? "bg-purple-500 text-white" : "bg-slate-700 text-slate-400"
                                                    }`}>
                                                    {tech.name.substring(0, 2).toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className={`text-sm font-bold ${selectedTechnician === tech.id ? "text-purple-300" : "text-white"}`}>{tech.name}</p>
                                                    <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded border ${tech.status === 'Active'
                                                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                                            : "bg-slate-500/10 text-slate-400 border-slate-500/20"
                                                        }`}>
                                                        {tech.status}
                                                    </span>
                                                </div>
                                            </div>
                                            {selectedTechnician === tech.id && <CheckCircle size={18} className="text-purple-400" />}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="px-8 py-6 bg-black/20 border-t border-white/10 flex justify-end gap-3">
                            <button
                                onClick={() => setIsAssignModalOpen(false)}
                                className="px-6 py-2.5 bg-white/5 border border-white/10 text-slate-300 rounded-xl hover:bg-white/10 hover:text-white font-bold transition-colors uppercase tracking-wider text-sm"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleAssign}
                                disabled={!selectedTechnician}
                                className="px-6 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(147,51,234,0.3)] hover:shadow-[0_0_30px_rgba(147,51,234,0.5)] uppercase tracking-wider text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                            >
                                Confirm Assignment <CheckCircle size={14} />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
