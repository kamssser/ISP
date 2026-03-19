"use client";

import { useState, useEffect } from "react";
import { ArrowRightLeft, Search, User, Briefcase, CheckCircle, ArrowRight, AlertCircle, RefreshCw } from "lucide-react";
import Toast from "@/components/Toast";
import Pagination from "@/components/Pagination";

interface Technician {
    id: number;
    name: string;
    email: string;
}

interface Job {
    id: number;
    name: string;
    address: string;
    status: string;
    technician_id: number;
}

export default function SwapJobPage() {
    const [technicians, setTechnicians] = useState<Technician[]>([]);
    const [jobs, setJobs] = useState<Job[]>([]);
    const [sourceTech, setSourceTech] = useState<number | null>(null);
    const [targetTech, setTargetTech] = useState<number | null>(null);
    const [selectedJobs, setSelectedJobs] = useState<number[]>([]);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(5);

    const API_URL = "http://localhost:8000";

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                const techRes = await fetch(`${API_URL}/technicians`);
                if (techRes.ok) setTechnicians(await techRes.json());

                // Fetch ALL jobs initially? Or just fetch when source tech selected?
                // For simplicity, let's fetch all active jobs for now
                const jobsRes = await fetch(`${API_URL}/jobs?status=Process`);
                if (jobsRes.ok) setJobs(await jobsRes.json());

            } catch (error) {
                console.error("Failed to fetch initial data", error);
            } finally {
                setLoading(false);
            }
        };

        fetchInitialData();
    }, []);

    const handleSwap = async () => {
        if (!sourceTech || !targetTech || selectedJobs.length === 0) {
            setToast({ message: "Select source, target, and at least one job.", type: "error" });
            return;
        }

        if (sourceTech === targetTech) {
            setToast({ message: "Source and Target technician cannot be the same.", type: "error" });
            return;
        }

        try {
            const res = await fetch(`${API_URL}/jobs/swap`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    job_ids: selectedJobs,
                    new_technician_id: targetTech
                })
            });

            if (res.ok) {
                setToast({ message: "Jobs transferred successfully!", type: "success" });
                setSelectedJobs([]);
                // Refresh jobs
                const jobsRes = await fetch(`${API_URL}/jobs?status=Process`);
                if (jobsRes.ok) setJobs(await jobsRes.json());
            } else {
                setToast({ message: "Failed to transfer jobs.", type: "error" });
            }
        } catch (error) {
            setToast({ message: "Network error.", type: "error" });
        }
    };

    const toggleJobSelection = (jobId: number) => {
        setSelectedJobs(prev =>
            prev.includes(jobId) ? prev.filter(id => id !== jobId) : [...prev, jobId]
        );
    };

    const handleSelectAll = () => {
        if (sourceJobs.length === selectedJobs.length) {
            setSelectedJobs([]);
        } else {
            setSelectedJobs(sourceJobs.map(j => j.id));
        }
    };

    // Filter jobs by source technician
    const sourceJobs = sourceTech ? jobs.filter(j => j.technician_id === sourceTech) : [];

    // Pagination Logic
    const totalPages = Math.ceil(sourceJobs.length / rowsPerPage);
    const paginatedJobs = sourceJobs.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

            <div className="flex items-end justify-between">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight uppercase italic relative inline-block">
                        Technician <span className="text-purple-500">Swap</span>
                        <div className="absolute -bottom-2 left-0 w-1/3 h-1 bg-purple-500 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.5)]"></div>
                    </h1>
                    <p className="text-slate-400 font-bold tracking-widest uppercase text-xs mt-2">Transfer active jobs between technicians.</p>
                </div>
                <div className="bg-purple-500/10 text-purple-400 px-4 py-2 rounded-lg border border-purple-500/20 text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                    <RefreshCw size={14} />
                    Active Jobs Only
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start relative">
                {/* Connector Arrow for Desktop */}
                <div className="hidden md:flex absolute left-1/2 top-24 -translate-x-1/2 z-10 text-slate-600">
                    <ArrowRight size={48} strokeWidth={1} />
                </div>

                {/* Source Technician */}
                <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-6 relative group">
                    <div className="absolute top-0 left-0 w-32 h-32 bg-purple-500/5 rounded-full blur-3xl -ml-16 -mt-16 pointer-events-none"></div>

                    <div className="flex items-center gap-4 border-b border-white/10 pb-4">
                        <div className="p-3 bg-red-500/10 text-red-400 rounded-xl border border-red-500/20">
                            <User size={24} />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-white uppercase tracking-wider">From (Source)</h2>
                            <p className="text-slate-400 text-xs">Technician currently holding jobs</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Select Source Technician</label>
                        <select
                            value={sourceTech || ""}
                            onChange={(e) => {
                                setSourceTech(Number(e.target.value));
                                setSelectedJobs([]); // Reset selections on tech change
                                setCurrentPage(1);
                            }}
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:border-red-500/50 focus:ring-2 focus:ring-red-500/20 outline-none transition-all text-white font-medium appearance-none cursor-pointer"
                        >
                            <option className="bg-slate-900" value="">-- Select Technician --</option>
                            {technicians.map(t => (
                                <option className="bg-slate-900" key={t.id} value={t.id}>{t.name}</option>
                            ))}
                        </select>

                        {/* Job List for Source */}
                        {sourceTech && (
                            <div className="mt-8 animate-in fade-in slide-in-from-left-4 duration-500">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                        <Briefcase size={14} className="text-red-500" />
                                        Assigned Jobs ({sourceJobs.length})
                                    </h3>
                                    {sourceJobs.length > 0 && (
                                        <button
                                            onClick={handleSelectAll}
                                            className="text-xs font-bold text-purple-400 hover:text-purple-300 transition-colors uppercase tracking-wider"
                                        >
                                            {selectedJobs.length === sourceJobs.length ? "Deselect All" : "Select All"}
                                        </button>
                                    )}
                                </div>

                                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                                    {paginatedJobs.length > 0 ? paginatedJobs.map(job => (
                                        <div
                                            key={job.id}
                                            onClick={() => toggleJobSelection(job.id)}
                                            className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 group/job relative overflow-hidden ${selectedJobs.includes(job.id)
                                                ? "bg-purple-500/10 border-purple-500/50 shadow-[0_0_15px_rgba(168,85,247,0.1)]"
                                                : "bg-white/5 border-white/10 hover:border-white/20 hover:bg-white/10"
                                                }`}
                                        >
                                            <div className="flex items-start justify-between">
                                                <div className="space-y-1">
                                                    <p className={`font-bold text-sm transition-colors ${selectedJobs.includes(job.id) ? "text-purple-300" : "text-white"}`}>{job.name}</p>
                                                    <p className="text-xs text-slate-400 font-medium">{job.address}</p>
                                                    <span className="inline-block mt-2 text-[10px] uppercase font-bold text-yellow-500 bg-yellow-500/10 px-2 py-0.5 rounded border border-yellow-500/20">
                                                        {job.status}
                                                    </span>
                                                </div>
                                                <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${selectedJobs.includes(job.id) ? "bg-purple-500 border-purple-500 text-white" : "border-slate-600 bg-transparent"
                                                    }`}>
                                                    {selectedJobs.includes(job.id) && <CheckCircle size={12} />}
                                                </div>
                                            </div>
                                        </div>
                                    )) : (
                                        <div className="text-center py-8 text-slate-500 italic text-sm border border-dashed border-white/10 rounded-xl">
                                            No active jobs found for this technician.
                                        </div>
                                    )}
                                </div>

                                {sourceJobs.length > 0 && (
                                    <div className="mt-4">
                                        <Pagination
                                            currentPage={currentPage}
                                            totalPages={totalPages}
                                            onPageChange={setCurrentPage}
                                            rowsPerPage={rowsPerPage}
                                            onRowsPerPageChange={setRowsPerPage}
                                            totalItems={sourceJobs.length}
                                        />
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Target Technician */}
                <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-6 relative group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>

                    <div className="flex items-center gap-4 border-b border-white/10 pb-4">
                        <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
                            <User size={24} />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-white uppercase tracking-wider">To (Target)</h2>
                            <p className="text-slate-400 text-xs">Technician receiving jobs</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Select Target Technician</label>
                        <select
                            value={targetTech || ""}
                            onChange={(e) => setTargetTech(Number(e.target.value))}
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all text-white font-medium appearance-none cursor-pointer"
                        >
                            <option className="bg-slate-900" value="">-- Select Technician --</option>
                            {technicians.filter(t => t.id !== sourceTech).map(t => (
                                <option className="bg-slate-900" key={t.id} value={t.id}>{t.name}</option>
                            ))}
                        </select>

                        {/* Confirmation Panel */}
                        <div className={`mt-8 p-6 rounded-xl border transition-all duration-300 ${selectedJobs.length > 0 && targetTech
                            ? "bg-purple-500/10 border-purple-500/30 opacity-100"
                            : "bg-white/5 border-white/10 opacity-50 pointer-events-none grayscale"
                            }`}>
                            <h3 className="text-sm font-black text-white uppercase tracking-wider mb-2 flex items-center gap-2">
                                <ArrowRightLeft size={16} className="text-purple-400" />
                                Transfer Summary
                            </h3>
                            <div className="space-y-2 text-xs text-slate-300 mb-6">
                                <p className="flex justify-between">Source: <span className="font-bold text-red-400">{technicians.find(t => t.id === sourceTech)?.name || "-"}</span></p>
                                <p className="flex justify-between">Target: <span className="font-bold text-emerald-400">{technicians.find(t => t.id === targetTech)?.name || "-"}</span></p>
                                <p className="flex justify-between">Jobs Selected: <span className="font-bold text-white">{selectedJobs.length}</span></p>
                            </div>

                            <button
                                onClick={handleSwap}
                                disabled={!sourceTech || !targetTech || selectedJobs.length === 0}
                                className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl transition-all shadow-[0_0_20px_rgba(147,51,234,0.3)] hover:shadow-[0_0_30px_rgba(147,51,234,0.5)] uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <ArrowRightLeft size={16} /> Transfer Jobs
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
