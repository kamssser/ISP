"use client";

import { useState, useEffect } from "react";
import { Save, User, MapPin, Router, Calendar, CreditCard, FileText, Upload, Check, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import Toast from "@/components/Toast";


interface PackagePlan {
    id: number;
    name: string;
    price: number;
    speed_mbps: number;
    is_taxable: boolean;
}

interface MarketingSales {
    id: number;
    name: string;
    type: string;
}

export default function AddDataPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [packages, setPackages] = useState<PackagePlan[]>([]);
    const [marketing, setMarketing] = useState<MarketingSales[]>([]);
    const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

    // Form State
    const [formData, setFormData] = useState({
        fullName: "",
        identityNumber: "",
        phoneNumber: "",
        email: "",
        address: "",
        city: "",
        postalCode: "",
        coordinates: "",
        packagePlanId: "",
        marketingSalesId: "",
        installationDate: "",
    });

    const [ktpPhoto, setKtpPhoto] = useState<File | null>(null);
    const [housePhoto, setHousePhoto] = useState<File | null>(null);

    // Success Modal State
    const [createdCredentials, setCreatedCredentials] = useState<{ custom_id: string; pppoe_password: string } | null>(null);

    const API_URL = "http://localhost:8000";

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [pkgRes, mktRes] = await Promise.all([
                    fetch(`${API_URL}/packages`),
                    fetch(`${API_URL}/marketing`)
                ]);

                if (pkgRes.ok) setPackages(await pkgRes.json());
                if (mktRes.ok) setMarketing(await mktRes.json());
            } catch (error) {
                console.error("Failed to fetch dropdown options", error);
            }
        };
        fetchData();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, setFile: (file: File | null) => void) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        // Strict Validation
        if (!formData.fullName || !formData.identityNumber || !formData.phoneNumber || !formData.email ||
            !formData.address || !formData.city || !formData.postalCode || !formData.coordinates ||
            !formData.packagePlanId || !formData.marketingSalesId || !formData.installationDate ||
            !ktpPhoto || !housePhoto) {
            setToast({ message: "Please fill in ALL fields and upload BOTH photos.", type: "error" });
            setLoading(false);
            return;
        }

        const submitData = new FormData();
        submitData.append("full_name", formData.fullName);
        submitData.append("identity_number", formData.identityNumber);
        submitData.append("phone_number", formData.phoneNumber);
        submitData.append("email", formData.email);
        submitData.append("address", formData.address);
        submitData.append("city", formData.city);
        submitData.append("postal_code", formData.postalCode);
        submitData.append("coordinates", formData.coordinates);
        submitData.append("package_plan_id", formData.packagePlanId);
        submitData.append("marketing_sales_id", formData.marketingSalesId);
        submitData.append("installation_date", formData.installationDate);

        submitData.append("ktp_photo", ktpPhoto);
        submitData.append("house_photo", housePhoto);

        try {
            const res = await fetch(`${API_URL}/installations`, {
                method: "POST",
                body: submitData
            });

            if (res.ok) {
                const data = await res.json();
                setToast({ message: "Installation data saved successfully!", type: "success" });
                // Show Credentials Modal instead of reloading immediately
                if (data.custom_id && data.pppoe_password) {
                    setCreatedCredentials({
                        custom_id: data.custom_id,
                        pppoe_password: data.pppoe_password
                    });
                } else {
                    // Fallback if no credentials returned (shouldn't happen with new backend)
                    setTimeout(() => window.location.reload(), 1500);
                }
            } else {
                const err = await res.json();
                setToast({ message: `Error: ${err.detail || "Failed to save"}`, type: "error" });
            }
        } catch (error) {
            console.error("Submission failed", error);
            setToast({ message: "Network error. Please try again.", type: "error" });
        } finally {
            setLoading(false);
        }
    };

    const handleCloseModal = () => {
        setCreatedCredentials(null);
        window.location.reload();
    };

    // Calculate billing preview
    const selectedPackage = packages.find(p => p.id === parseInt(formData.packagePlanId || "0"));
    const monthlyFee = selectedPackage ? selectedPackage.price : 0;

    // Tax Calculation
    const taxRate = 0.11;
    const ppn = selectedPackage && selectedPackage.is_taxable ? monthlyFee * taxRate : 0;

    const total = monthlyFee + ppn;

    return (
        <div className="max-w-5xl mx-auto relative space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

            {/* Success Credentials Modal */}
            {createdCredentials && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="glass-card w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200 rounded-2xl border border-emerald-500/20 shadow-[0_0_50px_rgba(16,185,129,0.1)]">
                        <div className="p-8 text-center space-y-6">
                            <div className="w-20 h-20 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-500/20 shadow-[0_0_20px_rgba(16,185,129,0.2)]">
                                <Save size={40} />
                            </div>
                            <div>
                                <h2 className="text-2xl font-black text-white uppercase italic tracking-wider mb-2">Installation Created!</h2>
                                <p className="text-slate-400 text-sm">Please save these PPPOE credentials.</p>
                            </div>

                            <div className="bg-slate-900/50 p-6 rounded-xl border border-white/10 space-y-6 text-left relative overflow-hidden group">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">User ID</label>
                                    <div className="bg-black/40 border border-white/10 rounded-lg px-4 py-3 flex items-center justify-between group-hover:border-emerald-500/30 transition-colors">
                                        <code className="text-white font-mono font-bold text-lg tracking-wide">{createdCredentials.custom_id}</code>
                                        <div className="p-1 rounded bg-emerald-500/10 text-emerald-400">
                                            <Check size={14} />
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-white/5 space-y-4">
                                    <label className="text-[10px] font-bold text-purple-400 uppercase tracking-widest flex items-center gap-2">
                                        <Router size={12} />
                                        PPPOE Configuration
                                    </label>
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between bg-black/40 border border-white/10 rounded-lg px-4 py-3 group-hover:border-purple-500/30 transition-colors">
                                            <span className="text-xs text-slate-400 font-bold uppercase">Username</span>
                                            <code className="text-purple-400 font-mono font-bold">{createdCredentials.custom_id}</code>
                                        </div>
                                        <div className="flex items-center justify-between bg-black/40 border border-white/10 rounded-lg px-4 py-3 group-hover:border-red-500/30 transition-colors">
                                            <span className="text-xs text-slate-400 font-bold uppercase">Password</span>
                                            <code className="text-red-400 font-mono font-bold tracking-wider">{createdCredentials.pppoe_password}</code>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={handleCloseModal}
                                className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-3.5 rounded-xl transition-all shadow-[0_0_20px_rgba(147,51,234,0.3)] hover:shadow-[0_0_30px_rgba(147,51,234,0.5)] uppercase tracking-wider text-sm"
                            >
                                Done & Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="mb-8 flex items-end justify-between">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight uppercase italic relative inline-block">
                        New <span className="text-purple-500">Installation</span>
                        <div className="absolute -bottom-2 left-0 w-1/3 h-1 bg-purple-500 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.5)]"></div>
                    </h1>
                    <p className="text-slate-400 font-bold tracking-widest uppercase text-xs mt-2">Enter customer details for new service activation.</p>
                </div>
                <button
                    form="install-form"
                    type="submit"
                    disabled={loading}
                    className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(147,51,234,0.3)] hover:shadow-[0_0_30px_rgba(147,51,234,0.5)] disabled:opacity-70 disabled:cursor-not-allowed uppercase tracking-wider text-sm"
                >
                    {loading ? (
                        <span className="animate-spin inline-block w-4 h-4 border-2 border-white/20 border-t-white rounded-full"></span>
                    ) : (
                        <Save size={18} />
                    )}
                    {loading ? "Saving..." : "Save Installation"}
                </button>
            </div>

            <form id="install-form" onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Customer Information */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="glass-card p-8 rounded-2xl border border-white/10">
                        <div className="flex items-center gap-4 mb-8 border-b border-white/10 pb-6">
                            <div className="p-3 bg-purple-500/10 text-purple-400 rounded-xl border border-purple-500/20 shadow-[0_0_15px_rgba(168,85,247,0.1)]">
                                <User size={24} />
                            </div>
                            <h2 className="text-xl font-bold text-white uppercase tracking-wider">Customer Information</h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2 group">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider group-focus-within:text-purple-400 transition-colors">Full Name</label>
                                <input name="fullName" value={formData.fullName} onChange={handleChange} type="text" placeholder="e.g. John Doe" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all text-white placeholder-slate-600 font-medium" required />
                            </div>

                            <div className="space-y-2 group">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider group-focus-within:text-purple-400 transition-colors">ID Number (NIK/KTP)</label>
                                <input name="identityNumber" value={formData.identityNumber} onChange={handleChange} type="text" placeholder="16-digit ID number" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all text-white placeholder-slate-600 font-medium" required />
                            </div>

                            <div className="space-y-2 group">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider group-focus-within:text-purple-400 transition-colors">Phone Number</label>
                                <input name="phoneNumber" value={formData.phoneNumber} onChange={handleChange} type="tel" placeholder="e.g. 0812..." className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all text-white placeholder-slate-600 font-medium" required />
                            </div>

                            <div className="space-y-2 group">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider group-focus-within:text-purple-400 transition-colors">Email Address</label>
                                <input name="email" value={formData.email} onChange={handleChange} type="email" placeholder="e.g. john@example.com" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all text-white placeholder-slate-600 font-medium" required />
                            </div>
                        </div>
                    </div>

                    <div className="glass-card p-8 rounded-2xl border border-white/10">
                        <div className="flex items-center gap-4 mb-8 border-b border-white/10 pb-6">
                            <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.1)]">
                                <MapPin size={24} />
                            </div>
                            <h2 className="text-xl font-bold text-white uppercase tracking-wider">Installation Address</h2>
                        </div>

                        <div className="space-y-6">
                            <div className="space-y-2 group">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider group-focus-within:text-emerald-400 transition-colors">Street Address</label>
                                <textarea name="address" value={formData.address} onChange={handleChange} rows={3} placeholder="Full street address..." className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all text-white placeholder-slate-600 font-medium resize-none" required></textarea>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2 group">
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider group-focus-within:text-emerald-400 transition-colors">City / District</label>
                                    <input name="city" value={formData.city} onChange={handleChange} type="text" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all text-white placeholder-slate-600 font-medium" required />
                                </div>
                                <div className="space-y-2 group">
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider group-focus-within:text-emerald-400 transition-colors">Postal Code</label>
                                    <input name="postalCode" value={formData.postalCode} onChange={handleChange} type="text" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all text-white placeholder-slate-600 font-medium" required />
                                </div>
                            </div>

                            <div className="space-y-2 group">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider group-focus-within:text-emerald-400 transition-colors">Coordinates (Lat, Long)</label>
                                <div className="flex gap-2">
                                    <input name="coordinates" value={formData.coordinates} onChange={handleChange} type="text" placeholder="-6.2088, 106.8456" className="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all text-white placeholder-slate-600 font-medium" required />
                                    <button type="button" className="px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-emerald-400 rounded-xl font-bold text-xs transition-colors uppercase tracking-wider">
                                        Auto-detect
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="glass-card p-8 rounded-2xl border border-white/10">
                        <div className="flex items-center gap-4 mb-8 border-b border-white/10 pb-6">
                            <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/20 shadow-[0_0_15px_rgba(99,102,241,0.1)]">
                                <FileText size={24} />
                            </div>
                            <h2 className="text-xl font-bold text-white uppercase tracking-wider">Documents</h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2 group">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider group-hover:text-indigo-400 transition-colors">Resident Identity Card (KTP)</label>
                                <div className="border-2 border-dashed border-white/10 rounded-xl p-8 flex flex-col items-center justify-center text-center hover:bg-white/5 hover:border-indigo-500/30 transition-all cursor-pointer relative group-hover:shadow-[0_0_20px_rgba(99,102,241,0.1)]">
                                    <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, setKtpPhoto)} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
                                    <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-full mb-3 group-hover:scale-110 transition-transform">
                                        <Upload size={24} />
                                    </div>
                                    <span className="text-sm text-white font-bold">Click to upload KTP</span>
                                    <span className="text-xs text-slate-500 mt-2 font-medium">{ktpPhoto ? <span className="text-indigo-400">{ktpPhoto.name}</span> : "JPG, PNG up to 5MB"}</span>
                                </div>
                            </div>

                            <div className="space-y-2 group">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider group-hover:text-indigo-400 transition-colors">House Photo</label>
                                <div className="border-2 border-dashed border-white/10 rounded-xl p-8 flex flex-col items-center justify-center text-center hover:bg-white/5 hover:border-indigo-500/30 transition-all cursor-pointer relative group-hover:shadow-[0_0_20px_rgba(99,102,241,0.1)]">
                                    <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, setHousePhoto)} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
                                    <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-full mb-3 group-hover:scale-110 transition-transform">
                                        <Upload size={24} />
                                    </div>
                                    <span className="text-sm text-white font-bold">Click to upload Photo</span>
                                    <span className="text-xs text-slate-500 mt-2 font-medium">{housePhoto ? <span className="text-indigo-400">{housePhoto.name}</span> : "Front view of house"}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Service Details Sidebar */}
                <div className="space-y-8">
                    <div className="glass-card p-8 rounded-2xl border border-white/10">
                        <div className="flex items-center gap-4 mb-8 border-b border-white/10 pb-6">
                            <div className="p-3 bg-purple-500/10 text-purple-400 rounded-xl border border-purple-500/20 shadow-[0_0_15px_rgba(168,85,247,0.1)]">
                                <Router size={24} />
                            </div>
                            <h2 className="text-xl font-bold text-white uppercase tracking-wider">Service Details</h2>
                        </div>

                        <div className="space-y-6">
                            <div className="space-y-2 group">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider group-focus-within:text-purple-400 transition-colors">Package Plan</label>
                                <select
                                    name="packagePlanId"
                                    value={formData.packagePlanId}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all text-white font-medium appearance-none cursor-pointer"
                                    required
                                >
                                    <option className="bg-slate-900" value="">Select Package...</option>
                                    {packages.map(p => (
                                        <option className="bg-slate-900" key={p.id} value={p.id}>{p.name} - {p.speed_mbps} Mbps</option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-2 group">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider group-focus-within:text-purple-400 transition-colors">Installation Date</label>
                                <div className="relative">
                                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-purple-400 transition-colors" size={18} />
                                    <input
                                        name="installationDate"
                                        value={formData.installationDate}
                                        onChange={handleChange}
                                        type="date"
                                        className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all text-white font-medium appearance-none"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-2 group">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider group-focus-within:text-purple-400 transition-colors">Marketing/Sales</label>
                                <select
                                    name="marketingSalesId"
                                    value={formData.marketingSalesId}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all text-white font-medium appearance-none cursor-pointer"
                                    required
                                >
                                    <option className="bg-slate-900" value="">Select Sales/Marketing...</option>
                                    {marketing.map(m => (
                                        <option className="bg-slate-900" key={m.id} value={m.id}>{m.name} ({m.type})</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="glass-card p-8 rounded-2xl border border-white/10 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                        <div className="flex items-center gap-4 mb-8 border-b border-white/10 pb-6 relative z-10">
                            <div className="p-3 bg-orange-500/10 text-orange-400 rounded-xl border border-orange-500/20 shadow-[0_0_15px_rgba(249,115,22,0.1)]">
                                <CreditCard size={24} />
                            </div>
                            <h2 className="text-xl font-bold text-white uppercase tracking-wider">Billing</h2>
                        </div>

                        <div className="space-y-5 relative z-10">
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-slate-400 font-medium">Monthly Fee</span>
                                <span className="font-bold text-white font-mono">Rp {monthlyFee.toLocaleString("id-ID")}</span>
                            </div>
                            {selectedPackage && selectedPackage.is_taxable && (
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-slate-400 font-medium">PPN 11%</span>
                                    <span className="font-bold text-slate-300 font-mono">Rp {ppn.toLocaleString("id-ID")}</span>
                                </div>
                            )}
                            {!selectedPackage && (
                                <div className="flex items-center gap-2 text-xs text-orange-400/80 italic bg-orange-500/5 p-2 rounded-lg border border-orange-500/10">
                                    <AlertCircle size={14} />
                                    <span>Select a package to see tax details</span>
                                </div>
                            )}
                            <div className="pt-6 border-t border-white/10 flex justify-between items-center">
                                <span className="font-black text-white uppercase tracking-wide text-sm">Total First Payment</span>
                                <span className="font-black text-purple-400 text-xl font-mono shadow-[0_0_20px_rgba(168,85,247,0.2)]">Rp {total.toLocaleString("id-ID")}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
}
