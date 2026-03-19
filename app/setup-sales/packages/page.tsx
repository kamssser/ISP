"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, TrendingUp, Package, Zap, Tag, Check, X } from "lucide-react";
import Toast from "@/components/Toast";
import Pagination from "@/components/Pagination";
import ConfirmDialog from "@/components/ConfirmDialog";

interface PackagePlan {
    id: number;
    name: string;
    price: number;
    speed_mbps: number;
    is_taxable: boolean;
    created_at: string;
}

export default function PackagePlansPage() {
    const [packages, setPackages] = useState<PackagePlan[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

    // Confirm Dialog State
    const [confirmDialog, setConfirmDialog] = useState<{ isOpen: boolean; id: number | null }>({
        isOpen: false,
        id: null
    });

    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    // Form State
    const [newName, setNewName] = useState("");
    const [newPrice, setNewPrice] = useState("");
    const [newSpeed, setNewSpeed] = useState("");
    const [isTaxable, setIsTaxable] = useState(false);

    const API_URL = "http://localhost:8000";

    useEffect(() => {
        fetchPackages();
    }, []);

    const fetchPackages = async () => {
        try {
            const res = await fetch(`${API_URL}/packages`);
            if (res.ok) {
                const data = await res.json();
                setPackages(data);
            }
        } catch (error) {
            console.error("Failed to fetch packages", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        setConfirmDialog({ isOpen: true, id: id });
    };

    const confirmDelete = async () => {
        if (confirmDialog.id === null) return;
        try {
            const res = await fetch(`${API_URL}/packages/${confirmDialog.id}`, { method: "DELETE" });
            if (res.ok) {
                setPackages(packages.filter(p => p.id !== confirmDialog.id));
                setToast({ message: "Package deleted successfully", type: "success" });
            } else {
                setToast({ message: "Failed to delete package", type: "error" });
            }
        } catch (error) {
            console.error("Failed to delete", error);
            setToast({ message: "Network error", type: "error" });
        } finally {
            setConfirmDialog({ isOpen: false, id: null });
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch(`${API_URL}/packages`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: newName,
                    price: parseFloat(newPrice),
                    speed_mbps: parseInt(newSpeed),
                    is_taxable: isTaxable
                })
            });

            if (res.ok) {
                const newPkg = await res.json();
                setPackages([...packages, newPkg]);
                setIsModalOpen(false);
                setNewName("");
                setNewPrice("");
                setNewSpeed("");
                setIsTaxable(false);
                setToast({ message: "Package plan created successfully", type: "success" });
            }
        } catch (error) {
            console.error("Failed to create", error);
            setToast({ message: "Failed to create package", type: "error" });
        }
    };

    // Pagination Logic
    const totalPages = Math.ceil(packages.length / rowsPerPage);
    const currentPackages = packages.slice(
        (currentPage - 1) * rowsPerPage,
        currentPage * rowsPerPage
    );

    // Reset to page 1 when rowsPerPage changes
    useEffect(() => {
        setCurrentPage(1);
    }, [rowsPerPage, packages.length]);

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

            <ConfirmDialog
                isOpen={confirmDialog.isOpen}
                title="Delete Package Plan"
                message="Are you sure you want to delete this package? This will not affect existing customers but will remove it from the catalog."
                onConfirm={confirmDelete}
                onCancel={() => setConfirmDialog({ isOpen: false, id: null })}
            />

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight uppercase italic relative inline-block">
                        Package <span className="text-purple-500">Plans</span>
                        <div className="absolute -bottom-2 left-0 w-1/3 h-1 bg-purple-500 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.5)]"></div>
                    </h1>
                    <p className="text-slate-400 font-bold tracking-widest uppercase text-xs mt-2">Manage internet service packages and pricing.</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-2.5 rounded-xl font-bold shadow-[0_0_20px_rgba(147,51,234,0.3)] hover:shadow-[0_0_25px_rgba(147,51,234,0.5)] transition-all flex items-center gap-2 group uppercase tracking-wider text-xs"
                >
                    <Plus size={18} className="group-hover:rotate-90 transition-transform" />
                    Add Plan
                </button>
            </div>

            <div className="glass-card rounded-[2rem] overflow-hidden border-purple-500/10">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-white/[0.02] border-b border-white/[0.05]">
                            <tr>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Package Name</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Speed</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Price</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Tax</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.03]">
                            {loading ? (
                                <tr><td colSpan={5} className="px-8 py-12 text-center text-slate-500 font-bold tracking-widest uppercase animate-pulse">Loading Plans...</td></tr>
                            ) : packages.length === 0 ? (
                                <tr><td colSpan={5} className="px-8 py-12 text-center text-slate-500 font-bold tracking-widest uppercase">No packages found</td></tr>
                            ) : (
                                currentPackages.map((pkg) => (
                                    <tr key={pkg.id} className="hover:bg-white/[0.02] transition-colors group">
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-4">
                                                <div className="p-2.5 bg-purple-500/10 text-purple-400 rounded-xl border border-purple-500/10 group-hover:border-purple-500/30 transition-all shadow-[0_0_15px_rgba(168,85,247,0.1)]">
                                                    <Zap size={18} />
                                                </div>
                                                <span className="font-bold text-slate-200 group-hover:text-purple-400 transition-colors uppercase tracking-wide text-sm">{pkg.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-2">
                                                <TrendingUp size={14} className="text-emerald-500" />
                                                <span className="text-white font-bold">{pkg.speed_mbps} Mbps</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-2">
                                                <Tag size={14} className="text-slate-500" />
                                                <span className="font-mono text-purple-400 font-bold">
                                                    Rp {pkg.price.toLocaleString("id-ID")}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            {pkg.is_taxable ? (
                                                <span className="inline-flex items-center px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                                    <Check size={10} className="mr-1" /> Taxable
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest bg-slate-500/10 text-slate-400 border border-slate-500/10">
                                                    <X size={10} className="mr-1" /> No Tax
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-8 py-5 text-right">
                                            <button
                                                onClick={() => setConfirmDialog({ isOpen: true, id: pkg.id })}
                                                className="text-slate-500 hover:text-red-400 p-2 hover:bg-red-500/10 rounded-lg transition-all opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                    rowsPerPage={rowsPerPage}
                    onRowsPerPageChange={setRowsPerPage}
                    totalItems={packages.length}
                />
            </div>

            {/* Add Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
                    <div className="glass-card w-full max-w-lg p-8 rounded-[2rem] border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] relative overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="absolute top-0 right-0 w-40 h-40 bg-purple-500/20 rounded-full blur-[60px] -mr-20 -mt-20 pointer-events-none"></div>

                        <h2 className="text-xl font-black text-white uppercase italic tracking-wider mb-8 relative z-10 flex items-center gap-3">
                            <span className="w-1 h-6 bg-purple-500 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.8)]"></span>
                            New Package Plan
                        </h2>

                        <form onSubmit={handleCreate} className="space-y-6 relative z-10">
                            <div className="space-y-2">
                                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Package Name</label>
                                <input
                                    type="text"
                                    value={newName}
                                    onChange={e => setNewName(e.target.value)}
                                    className="w-full px-5 py-3 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all text-white placeholder-slate-600 font-medium"
                                    placeholder="e.g. Home Gamer 50"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Speed (Mbps)</label>
                                    <div className="relative">
                                        <input
                                            type="number"
                                            value={newSpeed}
                                            onChange={e => setNewSpeed(e.target.value)}
                                            className="w-full pl-5 pr-12 py-3 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all text-white placeholder-slate-600 font-medium"
                                            placeholder="50"
                                            required
                                        />
                                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">Mbps</span>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Price (IDR)</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">Rp</span>
                                        <input
                                            type="number"
                                            value={newPrice}
                                            onChange={e => setNewPrice(e.target.value)}
                                            className="w-full pl-10 pr-5 py-3 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all text-white placeholder-slate-600 font-medium"
                                            placeholder="250000"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 p-4 bg-white/5 rounded-xl border border-white/5">
                                <div className="relative flex items-center">
                                    <input
                                        type="checkbox"
                                        id="isTaxable"
                                        checked={isTaxable}
                                        onChange={e => setIsTaxable(e.target.checked)}
                                        className="peer h-5 w-5 cursor-pointer appearance-none rounded-md border border-slate-600 bg-slate-900 transition-all checked:border-purple-500 checked:bg-purple-500 hover:border-purple-400"
                                    />
                                    <Check className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-white opacity-0 transition-opacity peer-checked:opacity-100" size={12} />
                                </div>
                                <label htmlFor="isTaxable" className="text-sm text-slate-300 select-none cursor-pointer font-medium">
                                    Apply PPN 11% (Taxable)
                                </label>
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-6 py-2.5 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl font-bold tracking-wide transition-all uppercase text-xs"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-6 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold shadow-[0_0_20px_rgba(147,51,234,0.3)] hover:shadow-[0_0_25px_rgba(147,51,234,0.5)] transition-all uppercase tracking-wide text-xs"
                                >
                                    Create Package
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
