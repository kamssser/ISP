"use client";

import { useState, useEffect } from "react";
import { Search, Plus, Trash2, User, Mail, Phone, Wrench, Shield, Briefcase, X, ChevronRight } from "lucide-react";
import Toast from "@/components/Toast";
import Pagination from "@/components/Pagination";
import ConfirmDialog from "@/components/ConfirmDialog";

interface Technician {
    id: number;
    name: string;
    email?: string;
    phone: string;
    status: string;
}

export default function TechnicianPage() {
    const [technicians, setTechnicians] = useState<Technician[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    // Confirm Dialog State
    const [confirmDialog, setConfirmDialog] = useState<{ isOpen: boolean; id: number | null }>({
        isOpen: false,
        id: null
    });

    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    // Form State
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        status: "Active"
    });

    const API_URL = "http://localhost:8000";

    useEffect(() => {
        fetchTechnicians();
    }, []);

    const fetchTechnicians = async () => {
        try {
            const res = await fetch(`${API_URL}/technicians`);
            if (res.ok) {
                setTechnicians(await res.json());
            }
        } catch (error) {
            console.error("Failed to fetch technicians", error);
            setToast({ message: "Failed to load technicians", type: "error" });
        } finally {
            setLoading(false);
        }
    };

    const handleAddTechnician = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch(`${API_URL}/technicians`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                setToast({ message: "Technician added successfully", type: "success" });
                setIsAddModalOpen(false);
                setFormData({ name: "", email: "", phone: "", status: "Active" });
                fetchTechnicians();
            } else {
                setToast({ message: "Failed to add technician", type: "error" });
            }
        } catch (error) {
            setToast({ message: "Network error", type: "error" });
        }
    };

    const handleDelete = async (id: number) => {
        try {
            const res = await fetch(`${API_URL}/technicians/${id}`, {
                method: "DELETE"
            });

            if (res.ok) {
                setToast({ message: "Technician deleted", type: "success" });
                setTechnicians(prev => prev.filter(t => t.id !== id));
            } else {
                setToast({ message: "Failed to delete", type: "error" });
            }
        } catch (error) {
            setToast({ message: "Network error", type: "error" });
        } finally {
            setConfirmDialog({ isOpen: false, id: null });
        }
    };

    const filteredTechnicians = technicians.filter(tech =>
        tech.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tech.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tech.phone.includes(searchTerm)
    );

    // Pagination Logic
    const totalPages = Math.ceil(filteredTechnicians.length / rowsPerPage);
    const currentTechnicians = filteredTechnicians.slice(
        (currentPage - 1) * rowsPerPage,
        currentPage * rowsPerPage
    );

    // Reset to page 1 when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, rowsPerPage]);

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

            {/* Confirm Dialog */}
            <ConfirmDialog
                isOpen={confirmDialog.isOpen}
                title="Delete Technician"
                message="Are you sure you want to delete this technician? This action cannot be undone."
                onConfirm={() => confirmDialog.id && handleDelete(confirmDialog.id)}
                onCancel={() => setConfirmDialog({ isOpen: false, id: null })}
            />

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight uppercase italic relative inline-block">
                        Technician <span className="text-purple-500">Management</span>
                        <div className="absolute -bottom-2 left-0 w-1/3 h-1 bg-purple-500 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.5)]"></div>
                    </h1>
                    <p className="text-slate-400 font-bold tracking-widest uppercase text-xs mt-2">Manage Field Staff & Access</p>
                </div>

                {/* Decorative Blur */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 rounded-full blur-[80px] -mr-32 -mt-32 pointer-events-none"></div>

                <div className="flex gap-4 w-full md:w-auto relative z-10">
                    <div className="relative flex-1 md:w-72 group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-purple-400 transition-colors" size={18} />
                        <input
                            type="text"
                            placeholder="Search technicians..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all text-white placeholder-slate-500 text-sm font-medium"
                        />
                    </div>
                    <button
                        onClick={() => setIsAddModalOpen(true)}
                        className="flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(168,85,247,0.3)] hover:shadow-[0_0_25px_rgba(168,85,247,0.5)] active:scale-95 text-sm uppercase tracking-wider"
                    >
                        <Plus size={18} /> <span className="hidden md:inline">Add Technician</span>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {currentTechnicians.length > 0 ? (
                    currentTechnicians.map((tech) => (
                        <div key={tech.id} className="glass-card p-6 rounded-[2rem] relative group hover:-translate-y-1 transition-all duration-300 border border-white/5 hover:border-purple-500/20">
                            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/0 to-fuchsia-500/0 group-hover:from-purple-500/5 group-hover:to-fuchsia-500/5 rounded-[2rem] transition-all duration-500"></div>

                            <div className="flex justify-between items-start mb-6 relative z-10">
                                <div className="p-3 bg-purple-500/10 text-purple-400 rounded-2xl border border-purple-500/20 shadow-[0_0_15px_rgba(168,85,247,0.1)] group-hover:scale-110 transition-transform duration-300">
                                    <User size={24} />
                                </div>
                                <button
                                    onClick={() => setConfirmDialog({ isOpen: true, id: tech.id })}
                                    className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors border border-transparent hover:border-red-500/20"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>

                            <div className="relative z-10">
                                <h3 className="text-xl font-black text-white mb-2 tracking-tight">{tech.name}</h3>
                                <span className={cn(
                                    "inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border shadow-[0_0_10px_rgba(0,0,0,0.1)] mb-6",
                                    tech.status === 'Active'
                                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.1)]"
                                        : "bg-white/5 text-slate-400 border-white/10"
                                )}>
                                    {tech.status}
                                </span>

                                <div className="space-y-3 text-sm">
                                    <div className="flex items-center gap-3 text-slate-400 group-hover:text-slate-300 transition-colors">
                                        <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-slate-500">
                                            <Phone size={14} />
                                        </div>
                                        <span className="font-bold font-mono tracking-wide text-xs">{tech.phone}</span>
                                    </div>
                                    {tech.email && (
                                        <div className="flex items-center gap-3 text-slate-400 group-hover:text-slate-300 transition-colors">
                                            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-slate-500">
                                                <Mail size={14} />
                                            </div>
                                            <span className="font-medium truncate text-xs">{tech.email}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="col-span-full py-20 text-center text-slate-500 italic glass-card rounded-[2rem] border-dashed border-white/10 flex flex-col items-center justify-center">
                        <User size={48} className="mb-4 opacity-20" />
                        <p className="font-black uppercase tracking-widest text-xs">No technicians found. Add one to get started.</p>
                    </div>
                )}
            </div>

            <div className="glass-card p-4 rounded-2xl border border-white/5 bg-black/20">
                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                    rowsPerPage={rowsPerPage}
                    onRowsPerPageChange={setRowsPerPage}
                    totalItems={filteredTechnicians.length}
                />
            </div>

            {/* Add Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="glass-card w-full max-w-md p-8 rounded-[2rem] animate-in zoom-in-95 duration-200 border border-purple-500/20 shadow-[0_0_60px_rgba(147,51,234,0.3)] relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full -mr-16 -mt-16 blur-3xl"></div>
                        <div className="absolute bottom-0 left-0 w-32 h-32 bg-fuchsia-500/10 rounded-full -ml-16 -mb-16 blur-3xl"></div>

                        <div className="flex justify-between items-center mb-8 relative z-10 border-b border-white/10 pb-4">
                            <div>
                                <h2 className="text-xl font-black text-white uppercase italic tracking-wider">New <span className="text-purple-500">Technician</span></h2>
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Onboard Staff</p>
                            </div>
                            <button onClick={() => setIsAddModalOpen(false)} className="text-slate-500 hover:text-white transition-colors bg-white/5 hover:bg-white/10 p-2 rounded-full">
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleAddTechnician} className="space-y-6 relative z-10">
                            <div className="space-y-2">
                                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Full Name <span className="text-purple-500">*</span></label>
                                <input
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-5 py-4 bg-slate-950/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500/50 outline-none transition-all text-white placeholder-slate-600 font-bold text-sm"
                                    placeholder="Enter full name"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Phone Number <span className="text-purple-500">*</span></label>
                                <input
                                    type="text"
                                    required
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    className="w-full px-5 py-4 bg-slate-950/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500/50 outline-none transition-all text-white placeholder-slate-600 font-bold font-mono text-sm"
                                    placeholder="08..."
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Email (Optional)</label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="w-full px-5 py-4 bg-slate-950/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500/50 outline-none transition-all text-white placeholder-slate-600 font-bold text-sm"
                                    placeholder="technician@example.com"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Status</label>
                                <div className="relative">
                                    <select
                                        value={formData.status}
                                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                        className="w-full px-5 py-4 bg-slate-950/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500/50 outline-none transition-all text-white font-bold text-sm appearance-none cursor-pointer"
                                    >
                                        <option className="bg-slate-900" value="Active">Active</option>
                                        <option className="bg-slate-900" value="Inactive">Inactive</option>
                                    </select>
                                    <ChevronRight className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none rotate-90" size={16} />
                                </div>
                            </div>

                            <div className="flex gap-3 pt-6 border-t border-white/10 mt-4">
                                <button
                                    type="button"
                                    onClick={() => setIsAddModalOpen(false)}
                                    className="flex-1 px-4 py-3 bg-white/5 border border-white/10 text-slate-300 rounded-xl hover:bg-white/10 font-bold text-xs uppercase tracking-wider transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-all shadow-[0_0_20px_rgba(168,85,247,0.3)] hover:shadow-[0_0_25px_rgba(168,85,247,0.5)] active:scale-95"
                                >
                                    Save Technician
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

function cn(...classes: (string | undefined | null | false)[]) {
    return classes.filter(Boolean).join(' ');
}



