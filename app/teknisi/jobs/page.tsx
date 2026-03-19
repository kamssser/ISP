"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Search, Filter, Eye, MapPin, X, Phone, Save, AlertCircle, Wifi, Loader2, CheckCircle2, ChevronDown, ChevronUp, Settings2, Briefcase } from "lucide-react";
import Toast from "@/components/Toast";
import Pagination from "@/components/Pagination";

interface Installation {
    id: number;
    custom_id?: string;
    full_name: string;
    address: string;
    city: string;
    phone_number: string;
    status: string;
    technician_id?: number;
    package_plan: { name: string };
    coordinates?: string;
    pppoe_password?: string;
}

interface UncfgOnu {
    olt_id: number;
    olt_name: string;
    onu_index: string;
    sn: string;
    state: string;
    default_tcont_profile?: string;
    default_traffic_profile?: string;
    default_vlan_id?: number;
    default_vlan_profile?: string;
}

export default function TechnicianJobsPage() {
    const [jobs, setJobs] = useState<Installation[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

    // Modal State
    const [selectedJob, setSelectedJob] = useState<Installation | null>(null);
    const [newStatus, setNewStatus] = useState("");
    const [statusReason, setStatusReason] = useState("");

    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    // Provisioning State
    const [isProvModalOpen, setIsProvModalOpen] = useState(false);
    const [provJob, setProvJob] = useState<Installation | null>(null);
    const [scanning, setScanning] = useState(false);
    const [detectedOnus, setDetectedOnus] = useState<UncfgOnu[]>([]);
    const [selectedOnu, setSelectedOnu] = useState<UncfgOnu | null>(null);
    const [provLoading, setProvLoading] = useState(false);
    const [showAdvanced, setShowAdvanced] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [successDetails, setSuccessDetails] = useState<{ onu_index: string, onu_id: number, olt_name: string } | null>(null);

    // Form for provisioning
    const [provForm, setProvForm] = useState({
        name: '',
        service_desc: '',
        username: '',
        password: '',
        onu_id: '',
        tcont_profile: 'default',
        traffic_profile: 'default',
        vlan_id: 1,
        vlan_profile: 'PPPOE',
        onu_type: 'ALL',
        service_name: 'default'
    });

    const API_URL = "http://localhost:8000";

    const startProvisioning = (job: Installation) => {
        setProvJob(job);
        setIsProvModalOpen(true);
        setSelectedOnu(null);
        performGlobalScan();
    };

    const performGlobalScan = async () => {
        setScanning(true);
        setDetectedOnus([]);
        try {
            const res = await fetch(`${API_URL}/provisioning/scan-all`);
            if (res.ok) {
                const data = await res.json();
                setDetectedOnus(data);
            } else {
                setToast({ message: "Failed to scan OLTs", type: "error" });
            }
        } catch (error) {
            setToast({ message: "Network error during scan", type: "error" });
        } finally {
            setScanning(false);
        }
    };

    const handleSelectOnu = (onu: UncfgOnu) => {
        setSelectedOnu(onu);
        // Pre-fill form immediately with OLT defaults if they exist
        if (provJob) {
            setProvForm({
                ...provForm,
                name: provJob.full_name,
                service_desc: provJob.package_plan?.name || 'HSD_INTERNET',
                username: provJob.custom_id || '',
                password: provJob.pppoe_password || '123456',
                onu_id: '',
                // Use OLT defaults
                tcont_profile: onu.default_tcont_profile || 'default',
                traffic_profile: onu.default_traffic_profile || 'default',
                vlan_id: onu.default_vlan_id || 1,
                vlan_profile: onu.default_vlan_profile || 'PPPOE'
            });
            // Try fetch next ID and confirm profiles for the specific OLT/Interface (Quick mode)
            fetchNextOnuId(onu);
        }
    };

    const fetchNextOnuId = async (onu: UncfgOnu) => {
        try {
            // interface parsing like main page
            const match = onu.onu_index.match(/gpon-onu_(\d+\/\d+\/\d+):/);
            const iface = match ? match[1] : '';
            if (!iface) return;

            // Use quick=true to only get the Next ONU ID
            const res = await fetch(`${API_URL}/provisioning/init-data/${onu.olt_id}?interface=${iface}&quick=true`);
            if (res.ok) {
                const data = await res.json();
                if (data.next_onu_id) {
                    setProvForm(prev => ({ ...prev, onu_id: String(data.next_onu_id) }));
                }
            }
        } catch (e) {
            console.error("Failed to fetch next ID", e);
        }
    };

    const handleProvSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedOnu || !provJob) return;

        setProvLoading(true);
        try {
            const res = await fetch(`${API_URL}/provisioning/configure`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    olt_id: selectedOnu.olt_id,
                    onu_index: selectedOnu.onu_index,
                    sn: selectedOnu.sn,
                    onu_id: parseInt(provForm.onu_id),
                    name: provForm.name,
                    username: provForm.username,
                    password: provForm.password,
                    service_desc: provForm.service_desc,
                    tcont_profile: provForm.tcont_profile,
                    traffic_profile: provForm.traffic_profile,
                    vlan_id: provForm.vlan_id,
                    vlan_profile: provForm.vlan_profile
                })
            });

            if (res.ok) {
                // Close provision modal
                setIsProvModalOpen(false);

                // Show success modal details
                setSuccessDetails({
                    onu_index: `${selectedOnu.onu_index.split(':')[0]}:${parseInt(provForm.onu_id)}`,
                    onu_id: parseInt(provForm.onu_id),
                    olt_name: selectedOnu.olt_name
                });
                setShowSuccessModal(true);

                // Pre-configure job status update for later
                setSelectedJob(provJob);
                setNewStatus("Complete");
            } else {
                const err = await res.json();
                setToast({ message: `Error: ${err.detail}`, type: "error" });
            }
        } catch (e) {
            setToast({ message: "Network error", type: "error" });
        } finally {
            setProvLoading(false);
        }
    };

    const fetchJobs = async () => {
        try {
            const res = await fetch(`${API_URL}/installations`);
            if (res.ok) {
                const data = await res.json();
                const assigned = data.filter((item: Installation) => item.technician_id !== null);
                setJobs(assigned);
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
                setToast({ message: "Status updated successfully", type: "success" });
                setJobs(prev => prev.map(j => j.id === selectedJob.id ? { ...j, status: newStatus } : j));
                setSelectedJob(null);
                setStatusReason("");
            } else {
                setToast({ message: "Failed to update status", type: "error" });
            }
        } catch (error) {
            setToast({ message: "Network error", type: "error" });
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
            case 'Complete': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
            case 'Problem': return 'bg-red-500/10 text-red-400 border-red-500/20';
            case 'Pending': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
            case 'Process': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
            default: return 'bg-white/5 text-slate-400 border-white/10';
        }
    };

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight uppercase italic relative inline-block">
                        Technician <span className="text-purple-500">Workforce</span>
                        <div className="absolute -bottom-2 left-0 w-1/3 h-1 bg-purple-500 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.5)]"></div>
                    </h1>
                    <p className="text-slate-400 font-bold tracking-widest uppercase text-xs mt-2">Field Operations & Installation</p>
                </div>

                {/* Search & Filter */}
                <div className="flex gap-4 w-full md:w-auto">
                    <div className="relative flex-1 md:w-72 group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-purple-400 transition-colors" size={18} />
                        <input
                            type="text"
                            placeholder="Search job ticket..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all text-white placeholder-slate-500 text-sm font-medium"
                        />
                    </div>
                    <div className="relative">
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="appearance-none pl-4 pr-10 py-3 bg-purple-600 hover:bg-purple-500 text-white border-0 rounded-xl outline-none transition-all text-sm font-bold shadow-[0_0_20px_rgba(147,51,234,0.3)] hover:shadow-[0_0_25px_rgba(147,51,234,0.5)] cursor-pointer"
                        >
                            <option className="bg-slate-900 text-white" value="All">All Status</option>
                            <option className="bg-slate-900 text-white" value="Process">Process</option>
                            <option className="bg-slate-900 text-white" value="Pending">Pending</option>
                            <option className="bg-slate-900 text-white" value="Problem">Problem</option>
                            <option className="bg-slate-900 text-white" value="Complete">Complete</option>
                        </select>
                        <Filter size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-white pointer-events-none" />
                    </div>
                </div>
            </div>

            {/* Job List */}
            <div className="glass-card overflow-hidden rounded-[2rem] relative group border-purple-500/10">
                <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/5 rounded-full blur-[60px] -mr-32 -mt-32 pointer-events-none"></div>

                <div className="overflow-x-auto relative z-10">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-black/40 border-b border-white/5">
                            <tr>
                                <th className="px-6 py-5 font-black text-slate-500 uppercase tracking-widest text-[10px]">User ID</th>
                                <th className="px-6 py-5 font-black text-slate-500 uppercase tracking-widest text-[10px]">Customer</th>
                                <th className="px-6 py-5 font-black text-slate-500 uppercase tracking-widest text-[10px]">Address</th>
                                <th className="px-6 py-5 font-black text-slate-500 uppercase tracking-widest text-[10px]">Package</th>
                                <th className="px-6 py-5 font-black text-slate-500 uppercase tracking-widest text-[10px]">Status</th>
                                <th className="px-6 py-5 font-black text-slate-500 uppercase tracking-widest text-[10px] text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {currentJobs.length > 0 ? (
                                currentJobs.map((item) => (
                                    <tr key={item.id} className="hover:bg-purple-500/5 transition-colors group/row">
                                        <td className="px-6 py-5 font-mono text-purple-400 font-bold tracking-wider text-xs">{item.custom_id || `#${item.id}`}</td>
                                        <td className="px-6 py-5 font-bold text-white max-w-[150px] truncate" title={item.full_name}>{item.full_name}</td>
                                        <td className="px-6 py-5 text-slate-400 max-w-xs truncate font-medium text-xs" title={item.address}>{item.address}, {item.city}</td>
                                        <td className="px-6 py-5">
                                            <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider bg-blue-500/10 text-blue-400 border border-blue-500/20 shadow-[0_0_10px_rgba(59,130,246,0.1)]">
                                                {item.package_plan?.name}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border shadow-[0_0_10px_rgba(0,0,0,0.1)] ${getStatusColor(item.status)}`}>
                                                {item.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5 text-right flex justify-end gap-2">
                                            {item.status === 'Process' && (
                                                <button
                                                    onClick={() => startProvisioning(item)}
                                                    className="px-3 py-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-lg hover:bg-emerald-500/20 text-[10px] font-black uppercase tracking-wider transition-all shadow-[0_0_10px_rgba(16,185,129,0.1)] hover:shadow-[0_0_15px_rgba(16,185,129,0.3)] flex items-center gap-1.5"
                                                >
                                                    <Wifi size={12} /> Provision
                                                </button>
                                            )}
                                            <button
                                                onClick={() => {
                                                    setSelectedJob(item);
                                                    setNewStatus(item.status);
                                                    setStatusReason("");
                                                }}
                                                className={cn(
                                                    "px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all border flex items-center gap-1.5",
                                                    item.status === 'Complete'
                                                        ? "bg-white/5 text-slate-400 border-white/10 hover:bg-white/10"
                                                        : "bg-purple-600 hover:bg-purple-500 text-white border-transparent shadow-[0_0_10px_rgba(147,51,234,0.3)]"
                                                )}
                                            >
                                                {item.status === 'Complete' ? <Eye size={12} /> : <Settings2 size={12} />}
                                                {item.status === 'Complete' ? 'Details' : 'Manage'}
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} className="px-6 py-20 text-center text-slate-500 italic bg-white/[0.02]">
                                        <Briefcase size={40} className="mx-auto mb-4 opacity-20" />
                                        <p className="font-bold uppercase tracking-widest text-xs">No active assignments found</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="border-t border-white/5 bg-black/20 p-4">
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

            {/* Smart Provisioning Modal */}
            {isProvModalOpen && provJob && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="glass-card w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-200 rounded-[2rem] border-purple-500/20 shadow-[0_0_50px_rgba(0,0,0,0.5)]">
                        {/* Header */}
                        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-black/40 sticky top-0 z-20">
                            <div className="flex flex-col">
                                <h2 className="text-lg font-black text-white flex items-center gap-2 uppercase italic tracking-wide">
                                    <Wifi className="text-emerald-400" size={20} />
                                    ONU <span className="text-purple-500">Provisioning</span>
                                </h2>
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">Target: <span className="text-purple-400">{provJob.full_name}</span> ({provJob.custom_id})</p>
                            </div>
                            <button onClick={() => setIsProvModalOpen(false)} className="p-2 text-slate-500 hover:text-white hover:bg-white/10 rounded-full transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
                            {/* Step 1: Scan Results */}
                            {!selectedOnu ? (
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center bg-blue-500/5 p-4 rounded-xl border border-blue-500/10">
                                        <h3 className="font-black text-slate-300 text-xs uppercase tracking-wider flex items-center gap-2">
                                            Scanning OLT Nodes...
                                            {scanning && <Loader2 className="animate-spin text-purple-400" size={14} />}
                                        </h3>
                                        <button
                                            onClick={performGlobalScan} disabled={scanning}
                                            className="text-[10px] font-black text-purple-400 hover:text-purple-300 hover:underline flex items-center gap-1 uppercase tracking-wide"
                                        >
                                            <Wifi size={12} /> Scan Network
                                        </button>
                                    </div>

                                    {scanning && !detectedOnus.length && (
                                        <div className="py-12 flex flex-col items-center justify-center text-slate-500 space-y-3">
                                            <Loader2 size={32} className="animate-spin text-purple-500" />
                                            <p className="animate-pulse text-xs font-bold uppercase tracking-widest">Detecting unconfigured devices...</p>
                                        </div>
                                    )}

                                    {!scanning && !detectedOnus.length && (
                                        <div className="py-16 flex flex-col items-center justify-center text-slate-500 bg-white/[0.02] rounded-2xl border border-dashed border-white/10">
                                            <AlertCircle size={32} className="mb-3 opacity-20" />
                                            <p className="text-xs font-bold uppercase tracking-widest text-slate-600">No signals detected</p>
                                            <button onClick={performGlobalScan} className="mt-4 px-4 py-2 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-lg font-bold text-[10px] uppercase tracking-wider hover:bg-purple-500/20 transition-colors">Retry Scan</button>
                                        </div>
                                    )}

                                    {detectedOnus.length > 0 && (
                                        <div className="grid gap-3">
                                            {detectedOnus.map((onu, idx) => (
                                                <button
                                                    key={idx}
                                                    onClick={() => handleSelectOnu(onu)}
                                                    className="group flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-xl hover:border-purple-500/50 hover:bg-purple-500/10 hover:shadow-[0_0_20px_rgba(168,85,247,0.15)] transition-all text-left"
                                                >
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-10 h-10 bg-purple-500/10 rounded-full flex items-center justify-center text-purple-400 group-hover:bg-purple-500 group-hover:text-white transition-colors border border-purple-500/20">
                                                            <Wifi size={18} />
                                                        </div>
                                                        <div>
                                                            <div className="font-black text-white group-hover:text-purple-400 transition-colors text-sm">{onu.sn}</div>
                                                            <div className="text-[10px] text-slate-500 font-mono group-hover:text-slate-400 mt-0.5">{onu.onu_index}</div>
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <div className="text-[10px] font-black text-slate-500 uppercase tracking-wider">{onu.olt_name}</div>
                                                        <div className="text-[9px] text-emerald-400 font-black uppercase tracking-widest bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 mt-1 inline-block">{onu.state}</div>
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ) : (
                                /* Step 2: Provisioning Form */
                                <form onSubmit={handleProvSubmit} className="space-y-6">
                                    <div className="flex items-center justify-between bg-emerald-500/10 p-4 rounded-xl border border-emerald-500/20 mb-2">
                                        <div className="flex items-center gap-4">
                                            <div className="bg-emerald-500/20 p-2.5 rounded-lg shadow-sm">
                                                <Wifi size={20} className="text-emerald-400" />
                                            </div>
                                            <div>
                                                <div className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Selected Device</div>
                                                <div className="text-sm font-bold text-white">{selectedOnu.sn} <span className="text-slate-500 mx-1">/</span> <span className="underline decoration-emerald-500/30">{selectedOnu.olt_name}</span></div>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setSelectedOnu(null)}
                                            className="text-[10px] font-black text-emerald-400 hover:text-emerald-300 hover:underline uppercase tracking-wider"
                                        >
                                            Change
                                        </button>
                                    </div>

                                    {/* Pre-filled Form Fields */}
                                    <div className="space-y-4">
                                        <div className="bg-white/[0.02] p-5 rounded-2xl border border-white/5 shadow-inner space-y-4">
                                            <h3 className="font-black text-slate-400 text-[10px] uppercase tracking-widest flex items-center gap-2">
                                                <div className="w-1.5 h-3 bg-purple-500 rounded-full"></div>
                                                Customer Profile
                                            </h3>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="col-span-2">
                                                    <label className="block text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-wider">Customer Name</label>
                                                    <input
                                                        type="text"
                                                        value={provForm.name}
                                                        readOnly
                                                        className="w-full bg-slate-950/50 text-slate-300 rounded-lg px-4 py-3 text-xs border border-white/10 font-bold"
                                                        required
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-wider">PPPOE Username</label>
                                                    <input
                                                        type="text"
                                                        value={provForm.username}
                                                        readOnly
                                                        className="w-full bg-slate-950/50 text-purple-400 rounded-lg px-4 py-3 text-xs border border-white/10 font-bold"
                                                        required
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-wider">PPPOE Password</label>
                                                    <input
                                                        type="text"
                                                        value={provForm.password}
                                                        readOnly
                                                        className="w-full bg-slate-950/50 text-slate-500 rounded-lg px-4 py-3 text-xs border border-white/10 font-mono"
                                                        required
                                                    />
                                                </div>
                                                <div className="col-span-2">
                                                    <label className="block text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-wider">Package Plan</label>
                                                    <input
                                                        type="text"
                                                        value={provForm.service_desc}
                                                        readOnly
                                                        className="w-full bg-slate-950/50 text-slate-500 rounded-lg px-4 py-3 text-xs border border-white/10"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-white/5 p-5 rounded-2xl border border-white/10 space-y-4">
                                            <h3 className="font-black text-slate-300 text-[10px] uppercase tracking-widest flex items-center gap-2">
                                                <div className="w-1.5 h-3 bg-emerald-500 rounded-full"></div>
                                                Network Configuration
                                            </h3>
                                            <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                                                <div className="bg-slate-950/50 p-4 rounded-xl border border-white/10">
                                                    <div className="text-slate-500 mb-1 tracking-wider text-[10px] font-bold">INTERFACE</div>
                                                    <div className="font-bold text-white tracking-widest">{selectedOnu.onu_index}</div>
                                                </div>
                                                <div className="bg-emerald-500/10 p-4 rounded-xl border border-emerald-500/20">
                                                    <div className="text-emerald-400/60 mb-1 tracking-wider text-[10px] font-bold">NEXT ONU ID</div>
                                                    <input
                                                        type="number"
                                                        value={provForm.onu_id}
                                                        readOnly
                                                        className="bg-transparent border-b border-emerald-500/30 w-full focus:outline-none font-black text-emerald-400 text-xl cursor-not-allowed"
                                                        placeholder="..."
                                                        required
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Advanced Toggle */}
                                        <div className="pt-2">
                                            <button
                                                type="button"
                                                onClick={() => setShowAdvanced(!showAdvanced)}
                                                className="flex items-center gap-2 text-purple-400 font-bold text-[10px] uppercase tracking-widest hover:text-purple-300 transition px-1"
                                            >
                                                <Settings2 size={14} />
                                                <span>Advanced Settings</span>
                                                {showAdvanced ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                            </button>

                                            {showAdvanced && (
                                                <div className="mt-4 animate-in fade-in slide-in-from-top-2 duration-200 space-y-4 p-5 bg-purple-500/5 rounded-xl border border-purple-500/10">
                                                    <div className="grid grid-cols-2 gap-4">
                                                        <div>
                                                            <label className="block text-[10px] font-black text-purple-400/60 mb-1.5 uppercase tracking-wider">TCONT PROFILE</label>
                                                            <input
                                                                type="text"
                                                                value={provForm.tcont_profile}
                                                                readOnly
                                                                className="w-full rounded-lg px-4 py-2.5 text-xs border font-bold bg-slate-950/50 border-white/10 text-purple-300 cursor-not-allowed"
                                                            />
                                                        </div>
                                                        <div>
                                                            <label className="block text-[10px] font-black text-purple-400/60 mb-1.5 uppercase tracking-wider">TRAFFIC PROFILE</label>
                                                            <input
                                                                type="text"
                                                                value={provForm.traffic_profile}
                                                                readOnly
                                                                className="w-full rounded-lg px-4 py-2.5 text-xs border font-bold bg-slate-950/50 border-white/10 text-purple-300 cursor-not-allowed"
                                                            />
                                                        </div>
                                                        <div>
                                                            <label className="block text-[10px] font-black text-purple-400/60 mb-1.5 uppercase tracking-wider">VLAN ID</label>
                                                            <input
                                                                type="number"
                                                                value={provForm.vlan_id}
                                                                readOnly
                                                                className="w-full rounded-lg px-4 py-2.5 text-xs border font-bold bg-slate-950/50 border-white/10 text-purple-300 cursor-not-allowed"
                                                            />
                                                        </div>
                                                        <div>
                                                            <label className="block text-[10px] font-black text-purple-400/60 mb-1.5 uppercase tracking-wider">VLAN PROFILE</label>
                                                            <input
                                                                type="text"
                                                                value={provForm.vlan_profile}
                                                                readOnly
                                                                className="w-full rounded-lg px-4 py-2.5 text-xs border font-bold bg-slate-950/50 border-white/10 text-purple-300 cursor-not-allowed"
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="pt-6 border-t border-white/10 flex justify-end gap-3 sticky bottom-0 bg-slate-950/90 backdrop-blur-md pb-2">
                                        <button
                                            type="button"
                                            onClick={() => setIsProvModalOpen(false)}
                                            className="px-5 py-2.5 text-slate-400 font-bold text-xs uppercase tracking-wider hover:text-white hover:bg-white/10 rounded-xl transition"
                                        >
                                            Abort
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={provLoading || !provForm.onu_id}
                                            className="px-8 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl disabled:opacity-50 flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_25px_rgba(16,185,129,0.5)] transition-all active:scale-95 min-w-[160px] text-xs uppercase tracking-wider"
                                        >
                                            {provLoading ? <Loader2 className="animate-spin" size={16} /> : <Wifi size={16} />}
                                            {provLoading ? 'Executing...' : 'Provision Unit'}
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Success Modal (Mirroring OnuProvisioningPage) */}
            {showSuccessModal && successDetails && (
                <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-[60] flex items-center justify-center p-4">
                    <div className="glass-card w-full max-w-sm animate-in fade-in zoom-in duration-200 overflow-hidden relative rounded-[2.5rem] border-emerald-500/20">
                        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-blue-500/10 opacity-50 pointer-events-none"></div>
                        <div className="p-8 flex flex-col items-center text-center relative z-10">
                            <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mb-6 shadow-[0_0_20px_rgba(16,185,129,0.2)] border-2 border-emerald-500/20">
                                <CheckCircle2 size={40} className="text-emerald-400 drop-shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                            </div>
                            <h2 className="text-2xl font-black text-white mb-2 tracking-tight uppercase italic">Provisioning <span className="text-emerald-400">Success</span></h2>
                            <p className="text-slate-400 mb-8 px-4 text-xs leading-relaxed font-bold uppercase tracking-wide">
                                Device configured and operational.
                            </p>

                            <div className="bg-slate-950/50 rounded-2xl p-5 w-full mb-8 text-left border border-white/10 space-y-3 shadow-inner">
                                <div className="flex justify-between items-center text-xs">
                                    <span className="text-slate-500 font-bold uppercase tracking-wider">OLT Node</span>
                                    <span className="font-bold text-white uppercase tracking-wider">{successDetails.olt_name}</span>
                                </div>
                                <div className="flex justify-between items-center text-xs">
                                    <span className="text-slate-500 font-bold uppercase tracking-wider">ONU Index</span>
                                    <span className="font-mono font-bold text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded-md border border-purple-500/20">{successDetails.onu_index}</span>
                                </div>
                                <div className="pt-3 border-t border-white/10 flex justify-between items-center mt-2">
                                    <span className="text-[10px] font-black text-emerald-500/80 tracking-widest uppercase">ASSIGNED ID</span>
                                    <span className="font-mono font-black text-emerald-400 text-3xl drop-shadow-[0_0_10px_rgba(16,185,129,0.4)]">{successDetails.onu_id}</span>
                                </div>
                            </div>

                            <button
                                onClick={() => setShowSuccessModal(false)}
                                className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_25px_rgba(16,185,129,0.5)] active:scale-95 uppercase tracking-wider text-xs"
                            >
                                Continue Operations
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Process Modal */}
            {selectedJob && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="glass-card w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200 rounded-[2rem] border-purple-500/20 filter drop-shadow-[0_0_40px_rgba(0,0,0,0.5)]">
                        <div className="flex items-center justify-between px-8 py-6 border-b border-white/10 bg-black/40">
                            <h2 className="text-lg font-black text-white uppercase italic tracking-wider">Process <span className="text-purple-500">Job</span></h2>
                            <button onClick={() => setSelectedJob(null)} className="p-2 text-slate-500 hover:text-white hover:bg-white/10 rounded-full transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-8 space-y-6 bg-slate-900/40">
                            {/* Customer Info Card */}
                            <div className="bg-purple-500/5 p-6 rounded-2xl border border-purple-500/10 relative overflow-hidden group">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full -mr-16 -mt-16 blur-xl pointer-events-none"></div>
                                <h3 className="font-black text-white mb-1 text-lg tracking-tight relative z-10">{selectedJob.full_name}</h3>
                                <p className="text-xs text-purple-300/80 mb-6 font-medium relative z-10">{selectedJob.address}, {selectedJob.city}</p>

                                <div className="flex gap-2 relative z-10">
                                    <button
                                        onClick={() => openWhatsApp(selectedJob.phone_number)}
                                        className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-white/5 text-slate-300 border border-white/10 rounded-xl hover:bg-green-500/10 hover:text-green-400 hover:border-green-500/20 transition-all font-bold text-xs uppercase tracking-wider"
                                    >
                                        <Phone size={14} /> WhatsApp
                                    </button>
                                    {selectedJob.coordinates && (
                                        <a
                                            href={`https://www.google.com/maps?q=${selectedJob.coordinates}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-white/5 border border-white/10 text-slate-300 rounded-xl hover:bg-blue-500/10 hover:text-blue-400 hover:border-blue-500/20 transition-colors font-bold text-xs uppercase tracking-wider"
                                        >
                                            <MapPin size={14} /> Map
                                        </a>
                                    )}
                                </div>
                            </div>

                            {/* Status Update */}
                            <div>
                                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Update Status</label>
                                <div className="relative">
                                    <select
                                        value={newStatus}
                                        onChange={(e) => setNewStatus(e.target.value)}
                                        className="w-full px-5 py-4 bg-black/20 border border-white/10 rounded-xl focus:ring-1 focus:ring-purple-500/50 focus:border-purple-500/50 outline-none transition-all text-white appearance-none font-bold text-sm cursor-pointer"
                                    >
                                        <option className="bg-slate-900" value="Process">Process</option>
                                        <option className="bg-slate-900" value="Pending">Pending</option>
                                        <option className="bg-slate-900" value="Problem">Problem</option>
                                        <option className="bg-slate-900" value="Complete">Complete</option>
                                    </select>
                                    <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={16} />
                                </div>

                                {(newStatus === 'Pending' || newStatus === 'Problem') && (
                                    <div className="mt-4 animate-in fade-in slide-in-from-top-2">
                                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">
                                            Reason / Note <span className="text-red-400">*</span>
                                        </label>
                                        <textarea
                                            value={statusReason}
                                            onChange={(e) => setStatusReason(e.target.value)}
                                            placeholder={`Please explain why the status is ${newStatus}...`}
                                            className="w-full px-5 py-4 bg-black/20 border border-white/10 rounded-xl focus:ring-1 focus:ring-purple-500/50 focus:border-purple-500/50 outline-none transition-all h-24 resize-none text-white placeholder-slate-600 text-sm font-medium"
                                            required
                                        />
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="px-8 py-6 border-t border-white/10 flex justify-end gap-3 bg-black/40">
                            <button
                                onClick={() => setSelectedJob(null)}
                                className="px-5 py-3 bg-white/5 border border-white/10 text-slate-400 rounded-xl hover:bg-white/10 font-bold text-xs uppercase tracking-wider transition-colors"
                            >
                                {selectedJob.status === 'Complete' ? 'Close' : 'Cancel'}
                            </button>
                            {selectedJob.status !== 'Complete' && (
                                <button
                                    onClick={handleUpdateStatus}
                                    className="px-6 py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-all shadow-[0_0_20px_rgba(147,51,234,0.3)] hover:shadow-[0_0_30px_rgba(147,51,234,0.5)] flex items-center gap-2"
                                >
                                    <Save size={16} /> Update Status
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
