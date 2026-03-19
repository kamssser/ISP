"use client";

import { useState, useEffect } from "react";
import { Search, Filter, CheckCircle, Eye, MapPin, X, User, Package, CreditCard, AlertCircle, FileText, Check } from "lucide-react";
import Toast from "@/components/Toast";
import Pagination from "@/components/Pagination";

interface Installation {
    id: number;
    custom_id?: string;
    full_name: string;
    identity_number: string;
    phone_number: string;
    email?: string;
    address: string;
    city: string;
    postal_code: string;
    coordinates?: string;
    package_plan_id: number;
    marketing_sales_id: number;
    installation_date: string;
    status: string;
    ktp_photo_path?: string;
    house_photo_path?: string;
}

interface PackagePlan {
    id: number;
    name: string;
    price: number;
    is_taxable: boolean;
}

export default function VerifDataPage() {
    const [installations, setInstallations] = useState<Installation[]>([]);
    const [packages, setPackages] = useState<PackagePlan[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("Pending"); // Default to Pending
    const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    // Modal State
    const [selectedInstallation, setSelectedInstallation] = useState<Installation | null>(null);
    const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);
    const [installationToVerify, setInstallationToVerify] = useState<number | null>(null);

    const API_URL = "http://localhost:8000";

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [instRes, pkgRes] = await Promise.all([
                fetch(`${API_URL}/installations`),
                fetch(`${API_URL}/packages`)
            ]);

            if (instRes.ok) setInstallations(await instRes.json());
            if (pkgRes.ok) setPackages(await pkgRes.json());
        } catch (error) {
            console.error("Failed to fetch data", error);
            setToast({ message: "Failed to load data", type: "error" });
        } finally {
            setLoading(false);
        }
    };

    const getPackageName = (id: number) => {
        const pkg = packages.find(p => p.id === id);
        return pkg ? pkg.name : "Unknown Package";
    };

    const handleVerify = async () => {
        if (!installationToVerify) return;

        try {
            const res = await fetch(`${API_URL}/installations/${installationToVerify}/status`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: "Verified" })
            });

            if (res.ok) {
                setToast({ message: "Data verified successfully", type: "success" });
                // Update local state
                setInstallations(prev => prev.map(i =>
                    i.id === installationToVerify ? { ...i, status: "Verified" } : i
                ));
                setIsVerifyModalOpen(false);
            } else {
                setToast({ message: "Failed to verify data", type: "error" });
            }
        } catch (error) {
            setToast({ message: "Network error", type: "error" });
        }
    };

    const confirmVerify = (id: number) => {
        setInstallationToVerify(id);
        setIsVerifyModalOpen(true);
    };

    // Filter Logic
    const filteredInstallations = installations.filter(item => {
        const matchesSearch =
            item.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.custom_id?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = statusFilter === "All" || item.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    // Pagination Logic
    const totalPages = Math.ceil(filteredInstallations.length / rowsPerPage);
    const currentInstallations = filteredInstallations.slice(
        (currentPage - 1) * rowsPerPage,
        currentPage * rowsPerPage
    );

    // Reset to page 1 when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, statusFilter, rowsPerPage]);

    return (
        <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

            <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight uppercase italic relative inline-block">
                        Data <span className="text-purple-500">Verification</span>
                        <div className="absolute -bottom-2 left-0 w-1/3 h-1 bg-purple-500 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.5)]"></div>
                    </h1>
                    <p className="text-slate-400 font-bold tracking-widest uppercase text-xs mt-2">Verify customer installation data for correctness.</p>
                </div>

                {/* Search & Filter */}
                <div className="flex gap-3 w-full md:w-auto">
                    <div className="relative flex-1 md:w-64">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="text-slate-500" size={18} />
                        </div>
                        <input
                            type="text"
                            placeholder="Search name, city, ID..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all text-white placeholder-slate-500 font-medium"
                        />
                    </div>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Filter className="text-slate-500" size={18} />
                        </div>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="pl-10 pr-8 py-3 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all appearance-none cursor-pointer text-white font-medium"
                        >
                            <option className="bg-slate-900" value="All">All Status</option>
                            <option className="bg-slate-900" value="Pending">Pending</option>
                            <option className="bg-slate-900" value="Verified">Verified</option>
                            <option className="bg-slate-900" value="Process">Process</option>
                            <option className="bg-slate-900" value="Done">Done</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Data List */}
            <div className="glass-card rounded-2xl border border-white/10 overflow-hidden relative">
                <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none"></div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-black/40 border-b border-white/10">
                            <tr>
                                <th className="px-6 py-4 font-black text-slate-400 uppercase tracking-wider text-xs">User ID</th>
                                <th className="px-6 py-4 font-black text-slate-400 uppercase tracking-wider text-xs">Full Name</th>
                                <th className="px-6 py-4 font-black text-slate-400 uppercase tracking-wider text-xs">Package</th>
                                <th className="px-6 py-4 font-black text-slate-400 uppercase tracking-wider text-xs">Region</th>
                                <th className="px-6 py-4 font-black text-slate-400 uppercase tracking-wider text-xs">Date</th>
                                <th className="px-6 py-4 font-black text-slate-400 uppercase tracking-wider text-xs">Status</th>
                                <th className="px-6 py-4 font-black text-slate-400 uppercase tracking-wider text-xs text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {loading ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-8 text-center text-slate-400">Loading verification data...</td>
                                </tr>
                            ) : currentInstallations.length > 0 ? (
                                currentInstallations.map((item) => (
                                    <tr key={item.id} className="group hover:bg-white/5 transition-all duration-300">
                                        <td className="px-6 py-4">
                                            <div className="font-mono text-purple-400 font-bold tracking-wider group-hover:text-purple-300 transition-colors shadow-[0_0_10px_rgba(168,85,247,0)] group-hover:shadow-[0_0_10px_rgba(168,85,247,0.3)] bg-purple-500/10 px-2 py-1 rounded inline-block">
                                                {item.custom_id || `#${item.id}`}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 font-bold text-white group-hover:text-purple-400 transition-colors">{item.full_name}</td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-wide">
                                                {getPackageName(item.package_plan_id)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-400 font-medium">
                                            <div className="flex items-center gap-1">
                                                <MapPin size={12} className="text-slate-500" />
                                                {item.city}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-slate-400 font-medium">{new Date(item.installation_date).toLocaleDateString()}</td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide border ${item.status === 'Verified' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.2)]" :
                                                item.status === 'Done' ? "bg-purple-500/10 text-purple-400 border-purple-500/20" :
                                                    item.status === 'Process' ? "bg-yellow-500/10 text-yellow-400 border-yellow-500/20" :
                                                        "bg-slate-500/10 text-slate-400 border-slate-500/20"
                                                }`}>
                                                {item.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => setSelectedInstallation(item)}
                                                    className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                                                    title="View Details"
                                                >
                                                    <Eye size={18} />
                                                </button>
                                                {item.status === 'Pending' && (
                                                    <button
                                                        onClick={() => confirmVerify(item.id)}
                                                        className="flex items-center gap-2 px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-lg transition-all shadow-[0_0_15px_rgba(147,51,234,0.3)] hover:shadow-[0_0_25px_rgba(147,51,234,0.5)] uppercase tracking-wider"
                                                        title="Verify Data"
                                                    >
                                                        <CheckCircle size={14} /> Verify
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={7} className="px-6 py-12 text-center text-slate-500 italic">
                                        No data found matching your criteria.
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
                        totalItems={filteredInstallations.length}
                    />
                </div>
            </div>

            {/* View Modal */}
            {selectedInstallation && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="glass-card rounded-2xl border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between px-8 py-6 border-b border-white/10 bg-black/20">
                            <h2 className="text-xl font-black text-white uppercase italic tracking-wider">Verification Details</h2>
                            <button onClick={() => setSelectedInstallation(null)} className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-8 overflow-y-auto max-h-[80vh] space-y-8">
                            <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-4 flex items-start gap-4">
                                <AlertCircle className="text-purple-400 shrink-0 mt-0.5" size={20} />
                                <div>
                                    <h4 className="font-bold text-purple-400 text-sm uppercase tracking-wide mb-2">Verification Checklist</h4>
                                    <ul className="text-sm text-slate-300 space-y-1 list-disc list-inside">
                                        <li>Check if KTP photo is clear and matches ID number.</li>
                                        <li>Verify house photo matches address/coordinates.</li>
                                        <li>Ensure package selection is appropriate for the region.</li>
                                    </ul>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2 border-b border-white/5 pb-2">
                                        <User size={14} className="text-purple-500" /> Customer Info
                                    </h3>
                                    <div className="space-y-2 text-sm">
                                        <p className="flex justify-between"><span className="text-slate-500 font-medium">User ID:</span> <span className="font-mono text-purple-400 font-bold tracking-wide">{selectedInstallation.custom_id || "-"}</span></p>
                                        <p className="flex justify-between"><span className="text-slate-500 font-medium">Name:</span> <span className="text-white font-bold">{selectedInstallation.full_name}</span></p>
                                        <p className="flex justify-between"><span className="text-slate-500 font-medium">ID (KTP):</span> <span className="text-slate-300">{selectedInstallation.identity_number}</span></p>
                                        <p className="flex justify-between"><span className="text-slate-500 font-medium">Phone:</span> <span className="text-slate-300">{selectedInstallation.phone_number}</span></p>
                                        <p className="flex justify-between"><span className="text-slate-500 font-medium">Email:</span> <span className="text-slate-300">{selectedInstallation.email || "-"}</span></p>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2 border-b border-white/5 pb-2">
                                        <MapPin size={14} className="text-emerald-500" /> Location
                                    </h3>
                                    <div className="space-y-2 text-sm text-slate-300">
                                        <p>{selectedInstallation.address}</p>
                                        <p>{selectedInstallation.city}, {selectedInstallation.postal_code}</p>
                                        {selectedInstallation.coordinates && (
                                            <a
                                                href={`https://www.google.com/maps?q=${selectedInstallation.coordinates}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-purple-400 hover:text-purple-300 hover:underline flex items-center gap-1 mt-2 font-bold text-xs uppercase tracking-wide"
                                            >
                                                Open in Maps <MapPin size={12} />
                                            </a>
                                        )}
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2 border-b border-white/5 pb-2">
                                        <Package size={14} className="text-purple-500" /> Service
                                    </h3>
                                    <div className="space-y-2 text-sm">
                                        <p className="flex justify-between"><span className="text-slate-500 font-medium">Plan:</span> <span className="text-white font-bold">{getPackageName(selectedInstallation.package_plan_id)}</span></p>
                                        <p className="flex justify-between"><span className="text-slate-500 font-medium">Date:</span> <span className="text-slate-300">{new Date(selectedInstallation.installation_date).toLocaleDateString()}</span></p>
                                        <p className="flex justify-between"><span className="text-slate-500 font-medium">Status:</span> <span className="text-slate-300">{selectedInstallation.status}</span></p>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2 border-b border-white/5 pb-2">
                                    <FileText size={14} className="text-orange-500" /> Documents
                                </h3>
                                <div className="grid grid-cols-2 gap-4">
                                    {selectedInstallation.ktp_photo_path ? (
                                        <div className="bg-black/30 border border-white/10 rounded-xl p-2 group cursor-pointer hover:border-purple-500/30 transition-colors">
                                            <p className="text-[10px] text-center text-slate-500 mb-2 font-bold uppercase tracking-wider">KTP Photo</p>
                                            <div className="overflow-hidden rounded-lg border border-white/5">
                                                <img src={`${API_URL}/${selectedInstallation.ktp_photo_path}`} alt="KTP" className="w-full h-32 object-cover group-hover:scale-110 transition-transform duration-500" />
                                            </div>
                                        </div>
                                    ) : <div className="text-sm text-slate-500 italic p-4 border border-white/10 rounded-xl text-center">No KTP Photo</div>}

                                    {selectedInstallation.house_photo_path ? (
                                        <div className="bg-black/30 border border-white/10 rounded-xl p-2 group cursor-pointer hover:border-purple-500/30 transition-colors">
                                            <p className="text-[10px] text-center text-slate-500 mb-2 font-bold uppercase tracking-wider">House Photo</p>
                                            <div className="overflow-hidden rounded-lg border border-white/5">
                                                <img src={`${API_URL}/${selectedInstallation.house_photo_path}`} alt="House" className="w-full h-32 object-cover group-hover:scale-110 transition-transform duration-500" />
                                            </div>
                                        </div>
                                    ) : <div className="text-sm text-slate-500 italic p-4 border border-white/10 rounded-xl text-center">No House Photo</div>}
                                </div>
                            </div>
                        </div>
                        <div className="px-8 py-6 bg-black/20 border-t border-white/10 flex justify-end gap-3">
                            {selectedInstallation.status === 'Pending' && (
                                <button
                                    onClick={() => {
                                        setInstallationToVerify(selectedInstallation.id);
                                        setSelectedInstallation(null);
                                        setIsVerifyModalOpen(true);
                                    }}
                                    className="px-6 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(147,51,234,0.3)] hover:shadow-[0_0_30px_rgba(147,51,234,0.5)] uppercase tracking-wider text-sm"
                                >
                                    Verify Data
                                </button>
                            )}
                            <button
                                onClick={() => setSelectedInstallation(null)}
                                className="px-6 py-2.5 bg-white/5 border border-white/10 text-slate-300 rounded-xl hover:bg-white/10 hover:text-white font-bold transition-colors uppercase tracking-wider text-sm"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Verify Confirmation Modal */}
            {isVerifyModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="glass-card rounded-2xl border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] w-full max-w-sm p-8 text-center animate-in zoom-in-95 duration-200 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 via-green-500 to-emerald-500"></div>

                        <div className="w-16 h-16 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 border border-emerald-500/20 shadow-[0_0_20px_rgba(16,185,129,0.2)]">
                            <CheckCircle size={32} />
                        </div>
                        <h2 className="text-xl font-black text-white uppercase italic tracking-wider mb-2">Verify Data?</h2>
                        <p className="text-sm text-slate-400 mb-8 font-medium">
                            Are you sure this data is correct? This will mark the installation as "Verified".
                        </p>
                        <div className="flex gap-4">
                            <button
                                onClick={() => setIsVerifyModalOpen(false)}
                                className="flex-1 px-4 py-3 bg-white/5 border border-white/10 text-slate-300 rounded-xl hover:bg-white/10 hover:text-white font-bold transition-colors uppercase tracking-wider text-xs"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleVerify}
                                className="flex-1 px-4 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] uppercase tracking-wider text-xs flex items-center justify-center gap-2"
                            >
                                Yes, Verify <Check size={14} />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
