"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, Users, Megaphone, Target, Globe, Share2, Store } from "lucide-react";
import Toast from "@/components/Toast";
import Pagination from "@/components/Pagination";
import ConfirmDialog from "@/components/ConfirmDialog";

interface MarketingEntry {
    id: number;
    name: string;
    type: string;
    created_at: string;
}

export default function MarketingSalesPage() {
    const [entries, setEntries] = useState<MarketingEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({ name: '', type: 'Direct Sales' });
    const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

    // Confirm Dialog State
    const [confirmDialog, setConfirmDialog] = useState<{ isOpen: boolean; id: number | null }>({
        isOpen: false,
        id: null
    });

    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    const API_URL = "http://localhost:8000";

    useEffect(() => {
        fetchEntries();
    }, []);

    const fetchEntries = async () => {
        try {
            const res = await fetch(`${API_URL}/marketing`);
            if (res.ok) {
                const data = await res.json();
                setEntries(data);
            }
        } catch (error) {
            console.error("Failed to fetch marketing", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        try {
            const res = await fetch(`${API_URL}/marketing/${id}`, { method: "DELETE" });
            if (res.ok) {
                setEntries(entries.filter(m => m.id !== id));
                setToast({ message: "Item deleted successfully", type: "success" });
            }
        } catch (error) {
            console.error("Failed to delete", error);
            setToast({ message: "Failed to delete item", type: "error" });
        } finally {
            setConfirmDialog({ isOpen: false, id: null });
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch(`${API_URL}/marketing`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                const newItem = await res.json();
                setEntries([...entries, newItem]);
                setIsModalOpen(false);
                setFormData({ name: '', type: 'Direct Sales' });
                setToast({ message: "Marketing channel added", type: "success" });
            }
        } catch (error) {
            console.error("Failed to create", error);
            setToast({ message: "Failed to add channel", type: "error" });
        }
    };

    // Pagination Logic
    const totalPages = Math.ceil(entries.length / rowsPerPage);
    const currentMarketing = entries.slice(
        (currentPage - 1) * rowsPerPage,
        currentPage * rowsPerPage
    );

    // Reset to page 1 when rowsPerPage changes
    useEffect(() => {
        setCurrentPage(1);
    }, [rowsPerPage, entries.length]);

    const getIconByType = (type: string) => {
        switch (type) {
            case 'Direct Sales': return <Target size={18} />;
            case 'Partner/Agent': return <Users size={18} />;
            case 'Social Media': return <Share2 size={18} />;
            case 'Website': return <Globe size={18} />;
            case 'Walk-in': return <Store size={18} />;
            default: return <Megaphone size={18} />;
        }
    };

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {toast && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast(null)}
                />
            )}

            <ConfirmDialog
                isOpen={confirmDialog.isOpen}
                title="Delete Marketing Channel"
                message="Are you sure you want to delete this channel? This action cannot be undone."
                onConfirm={() => confirmDialog.id && handleDelete(confirmDialog.id)}
                onCancel={() => setConfirmDialog({ isOpen: false, id: null })}
            />

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight uppercase italic relative inline-block">
                        Marketing <span className="text-purple-500">Nexus</span>
                        <div className="absolute -bottom-2 left-0 w-1/3 h-1 bg-purple-500 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.5)]"></div>
                    </h1>
                    <p className="text-slate-400 font-bold tracking-widest uppercase text-xs mt-2">Manage acquisition channels & agents</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-2.5 rounded-xl font-bold shadow-[0_0_20px_rgba(147,51,234,0.3)] hover:shadow-[0_0_25px_rgba(147,51,234,0.5)] transition-all flex items-center gap-2 group uppercase tracking-wider text-xs"
                >
                    <Plus size={18} className="group-hover:rotate-90 transition-transform" />
                    Initialize Channel
                </button>
            </div>

            <div className="glass-card rounded-[2rem] overflow-hidden border-purple-500/10">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-white/[0.02] border-b border-white/[0.05]">
                            <tr>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Channel Identity</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Classification</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-right">Directives</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.03]">
                            {loading ? (
                                <tr><td colSpan={3} className="px-8 py-12 text-center text-slate-500 font-bold tracking-widest uppercase animate-pulse">Synchronizing Data...</td></tr>
                            ) : entries.length === 0 ? (
                                <tr><td colSpan={3} className="px-8 py-12 text-center text-slate-500 font-bold tracking-widest uppercase">No active channels found</td></tr>
                            ) : (
                                currentMarketing.map((item) => (
                                    <tr key={item.id} className="hover:bg-white/[0.02] transition-colors group">
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-4">
                                                <div className="p-2.5 bg-purple-500/10 text-purple-400 rounded-xl border border-purple-500/10 group-hover:border-purple-500/30 transition-all shadow-[0_0_15px_rgba(168,85,247,0.1)]">
                                                    {getIconByType(item.type)}
                                                </div>
                                                <span className="font-bold text-slate-200 group-hover:text-purple-400 transition-colors uppercase tracking-wide text-sm">{item.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <span className="inline-flex items-center px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest bg-white/5 text-slate-400 border border-white/5 group-hover:border-white/10 transition-all">
                                                {item.type}
                                            </span>
                                        </td>
                                        <td className="px-8 py-5 text-right">
                                            <button
                                                onClick={() => setConfirmDialog({ isOpen: true, id: item.id })}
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
                    totalItems={entries.length}
                />
            </div>

            {/* Add Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
                    <div className="glass-card w-full max-w-md p-8 rounded-[2rem] border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] relative overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/20 rounded-full blur-[50px] -mr-16 -mt-16 pointer-events-none"></div>

                        <h2 className="text-xl font-black text-white uppercase italic tracking-wider mb-8 relative z-10 flex items-center gap-3">
                            <span className="w-1 h-6 bg-purple-500 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.8)]"></span>
                            New Channel
                        </h2>

                        <form onSubmit={handleCreate} className="space-y-6 relative z-10">
                            <div className="space-y-2">
                                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Channel Name</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-5 py-3 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all text-white placeholder-slate-600 font-medium"
                                    placeholder="e.g. AGENT-001 / INSTAGRAM_ADS"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Classification</label>
                                <select
                                    value={formData.type}
                                    onChange={e => setFormData({ ...formData, type: e.target.value })}
                                    className="w-full px-5 py-3 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all text-white font-medium appearance-none cursor-pointer"
                                >
                                    <option className="bg-slate-900 text-slate-300">Direct Sales</option>
                                    <option className="bg-slate-900 text-slate-300">Partner/Agent</option>
                                    <option className="bg-slate-900 text-slate-300">Social Media</option>
                                    <option className="bg-slate-900 text-slate-300">Walk-in</option>
                                    <option className="bg-slate-900 text-slate-300">Website</option>
                                </select>
                            </div>
                            <div className="flex justify-end gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-6 py-2.5 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl font-bold tracking-wide transition-all uppercase text-xs"
                                >
                                    Abort
                                </button>
                                <button
                                    type="submit"
                                    className="px-6 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold shadow-[0_0_20px_rgba(147,51,234,0.3)] hover:shadow-[0_0_25px_rgba(147,51,234,0.5)] transition-all uppercase tracking-wide text-xs"
                                >
                                    Initialize
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
