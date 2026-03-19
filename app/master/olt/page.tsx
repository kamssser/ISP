"use client";

import React, { useState, useEffect } from 'react';
import { Plus, Server, CheckCircle, XCircle, Trash2, Wifi, Terminal, Activity, AlertCircle, RefreshCw, X, Loader2 } from 'lucide-react';
import Toast from "@/components/Toast";
import Pagination from "@/components/Pagination";
import ConfirmDialog from "@/components/ConfirmDialog";

interface OLT {
    id: number;
    name: string;
    ip_address: string;
    port: number;
    snmp_port: number;
    olt_type: string;
    status: string;
    is_connected: boolean;
}

export default function OltMasterPage() {
    const [olts, setOlts] = useState<OLT[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [loadingTelnet, setLoadingTelnet] = useState(false);
    const [loadingSnmp, setLoadingSnmp] = useState(false);

    const [telnetResult, setTelnetResult] = useState<{ success: boolean; message: string } | null>(null);
    const [snmpResult, setSnmpResult] = useState<{ success: boolean; message: string } | null>(null);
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
    const [formData, setFormData] = useState({
        name: '',
        ip_address: '',
        port: 23, // Telnet Port
        snmp_port: 161, // SNMP Port
        olt_type: 'ZTE_C320',
        username: '',
        password: '',
        snmp_community: 'public',
        snmp_version: '2c',
        status: 'Active'
    });

    useEffect(() => {
        fetchOlts();
    }, []);

    const fetchOlts = async () => {
        try {
            const res = await fetch('http://localhost:8000/olts');
            if (res.ok) {
                const data = await res.json();
                setOlts(data);
            }
        } catch (error) {
            console.error("Failed to fetch OLTs", error);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const testConnection = async (protocol: 'Telnet' | 'SNMP') => {
        if (protocol === 'Telnet') {
            setLoadingTelnet(true);
            setTelnetResult(null);
        } else {
            setLoadingSnmp(true);
            setSnmpResult(null);
        }

        try {
            const payload = { ...formData, protocol, port: protocol === 'Telnet' ? formData.port : formData.snmp_port };

            const res = await fetch('http://localhost:8000/olts/test', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();

            const result = { success: res.ok, message: res.ok ? data.message : (data.detail || "Connection Failed") };

            if (protocol === 'Telnet') setTelnetResult(result);
            else setSnmpResult(result);

        } catch (error) {
            const result = { success: false, message: "Network Error" };
            if (protocol === 'Telnet') setTelnetResult(result);
            else setSnmpResult(result);
        } finally {
            if (protocol === 'Telnet') setLoadingTelnet(false);
            else setLoadingSnmp(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch('http://localhost:8000/olts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                setIsModalOpen(false);
                fetchOlts();
                // Reset form
                setFormData({
                    name: '',
                    ip_address: '',
                    port: 23,
                    snmp_port: 161,
                    olt_type: 'ZTE_C320',
                    username: '',
                    password: '',
                    snmp_community: 'public',
                    snmp_version: '2c',
                    status: 'Active'
                });
                setTelnetResult(null);
                setSnmpResult(null);
                setToast({ message: "OLT saved successfully", type: "success" });
            } else {
                setToast({ message: "Failed to save OLT configuration", type: "error" });
            }
        } catch (error) {
            setToast({ message: "Network error while saving", type: "error" });
        }
    };

    const handleDelete = async (id: number) => {
        try {
            const res = await fetch(`http://localhost:8000/olts/${id}`, { method: 'DELETE' });
            if (res.ok) {
                setToast({ message: "OLT deleted successfully", type: "success" });
                fetchOlts();
            } else {
                setToast({ message: "Failed to delete OLT", type: "error" });
            }
        } catch (error) {
            setToast({ message: "Network error during deletion", type: "error" });
        } finally {
            setConfirmDialog({ isOpen: false, id: null });
        }
    };

    // Pagination Logic
    const totalPages = Math.ceil(olts.length / rowsPerPage);
    const currentOlts = olts.slice(
        (currentPage - 1) * rowsPerPage,
        currentPage * rowsPerPage
    );

    // Reset to page 1 when rowsPerPage changes
    useEffect(() => {
        setCurrentPage(1);
    }, [rowsPerPage]);

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

            <ConfirmDialog
                isOpen={confirmDialog.isOpen}
                title="Remove OLT Configuration"
                message="Are you sure you want to delete this OLT? This will remove all associated connection settings and historical data."
                onConfirm={() => confirmDialog.id && handleDelete(confirmDialog.id)}
                onCancel={() => setConfirmDialog({ isOpen: false, id: null })}
            />

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight uppercase italic relative inline-block">
                        Master <span className="text-purple-500">OLT</span>
                        <div className="absolute -bottom-2 left-0 w-1/3 h-1 bg-purple-500 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.5)]"></div>
                    </h1>
                    <p className="text-slate-400 font-bold tracking-widest uppercase text-xs mt-2">Optical Line Terminal Configuration</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-2.5 rounded-xl font-bold shadow-[0_0_20px_rgba(147,51,234,0.3)] hover:shadow-[0_0_25px_rgba(147,51,234,0.5)] transition-all flex items-center gap-2 group uppercase tracking-wider text-xs"
                >
                    <Plus size={18} className="group-hover:rotate-90 transition-transform" />
                    Deploy Unit
                </button>
            </div>

            <div className="space-y-6">
                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                    rowsPerPage={rowsPerPage}
                    onRowsPerPageChange={setRowsPerPage}
                    totalItems={olts.length}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {olts.length === 0 ? (
                        <div className="col-span-full glass-card p-12 text-center rounded-[2rem] border-purple-500/10">
                            <Server size={48} className="mx-auto text-purple-500/20 mb-4" />
                            <p className="text-slate-500 font-bold uppercase tracking-widest text-sm">No OLT Units Deployed</p>
                        </div>
                    ) : (
                        currentOlts.map((olt) => (
                            <div key={olt.id} className="glass-card glass-card-hover p-6 rounded-[2rem] border-purple-500/10 group relative overflow-hidden transition-all duration-500 hover:border-purple-500/30">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-purple-600/10 rounded-full blur-[40px] -mr-16 -mt-16 transition-opacity opacity-50 group-hover:opacity-100" />

                                <div className="flex justify-between items-start mb-6 relative z-10">
                                    <div className="flex items-center gap-4">
                                        <div className="p-3 bg-purple-500/10 rounded-2xl text-purple-400 border border-purple-500/20 shadow-[0_0_15px_rgba(168,85,247,0.1)] group-hover:scale-110 transition-transform duration-500">
                                            <Wifi size={24} />
                                        </div>
                                        <div>
                                            <h3 className="font-black text-white text-lg tracking-wide uppercase italic">{olt.name}</h3>
                                            <p className="text-xs font-bold text-slate-500 tracking-wider font-mono">{olt.ip_address}</p>
                                        </div>
                                    </div>
                                    <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border ${olt.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.2)]' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                                        {olt.status}
                                    </span>
                                </div>

                                <div className="space-y-3 mb-6 bg-black/40 p-4 rounded-xl border border-white/5 backdrop-blur-md">
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="flex items-center gap-2 text-slate-500 font-bold uppercase tracking-wider"><Terminal size={12} className="text-purple-400" /> Telnet</span>
                                        <span className="font-mono text-purple-300 font-bold bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">{olt.port}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="flex items-center gap-2 text-slate-500 font-bold uppercase tracking-wider"><Activity size={12} className="text-blue-400" /> SNMP</span>
                                        <span className="font-mono text-blue-300 font-bold bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">{olt.snmp_port}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-xs border-t border-white/5 pt-2 mt-2">
                                        <span className="text-slate-500 font-bold uppercase tracking-wider">Model</span>
                                        <span className="font-bold text-white tracking-wide">{olt.olt_type}</span>
                                    </div>
                                </div>

                                <div className="flex justify-end pt-2 border-t border-white/5">
                                    <button
                                        onClick={() => setConfirmDialog({ isOpen: true, id: olt.id })}
                                        className="text-slate-500 hover:text-red-400 text-[10px] flex items-center gap-2 font-black uppercase tracking-widest transition-all hover:bg-red-500/10 px-3 py-2 rounded-lg group/del"
                                    >
                                        <Trash2 size={14} className="group-hover/del:text-red-500 transition-colors" /> Terminate
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Add Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
                    <div className="glass-card w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[2.5rem] border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] relative">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 rounded-full blur-[80px] -mr-32 -mt-32 pointer-events-none"></div>

                        <div className="sticky top-0 z-20 bg-black/60 backdrop-blur-xl p-8 border-b border-white/10 flex justify-between items-center">
                            <h2 className="text-2xl font-black text-white uppercase italic tracking-wider flex items-center gap-3">
                                <span className="w-1.5 h-8 bg-purple-500 rounded-full shadow-[0_0_15px_rgba(168,85,247,0.8)]"></span>
                                Deploy OLT Unit
                            </h2>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-white transition-colors bg-white/5 p-2 rounded-full hover:bg-white/10 group">
                                <X size={24} className="group-hover:rotate-90 transition-transform" />
                            </button>
                        </div>

                        <div className="p-8 relative z-10">
                            <form onSubmit={handleSubmit} className="space-y-8">
                                {/* General Info */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Identity</label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleInputChange}
                                            className="w-full px-5 py-3 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 outline-none transition-all text-white placeholder-slate-600 font-medium text-sm"
                                            placeholder="OLT Name"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Network Address</label>
                                        <input
                                            type="text"
                                            name="ip_address"
                                            value={formData.ip_address}
                                            onChange={handleInputChange}
                                            className="w-full px-5 py-3 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 outline-none transition-all text-white placeholder-slate-600 font-medium text-sm font-mono"
                                            placeholder="192.168.x.x"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Hardware Model</label>
                                        <select
                                            name="olt_type"
                                            value={formData.olt_type}
                                            onChange={handleInputChange}
                                            className="w-full px-5 py-3 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 outline-none transition-all text-white font-medium text-sm appearance-none cursor-pointer"
                                        >
                                            <option className="bg-slate-900">ZTE_C320</option>
                                            <option className="bg-slate-900">ZTE_C300</option>
                                            <option className="bg-slate-900">Huawei</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Admin User</label>
                                        <input
                                            type="text"
                                            name="username"
                                            value={formData.username}
                                            onChange={handleInputChange}
                                            className="w-full px-5 py-3 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 outline-none transition-all text-white placeholder-slate-600 font-medium text-sm"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Access Key</label>
                                        <input
                                            type="password"
                                            name="password"
                                            value={formData.password}
                                            onChange={handleInputChange}
                                            className="w-full px-5 py-3 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 outline-none transition-all text-white placeholder-slate-600 font-medium text-sm"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    {/* Column 1: Telnet Config */}
                                    <div className="glass-card p-6 rounded-2xl border-purple-500/10 bg-purple-500/5">
                                        <h3 className="font-black text-white mb-6 flex items-center gap-3 uppercase text-xs tracking-widest border-b border-white/5 pb-4">
                                            <span className="p-1.5 bg-purple-500/20 text-purple-400 rounded-lg"><Terminal size={14} /></span>
                                            Telnet Protocol
                                        </h3>
                                        <div className="space-y-6">
                                            <div className="space-y-2">
                                                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Port Interface</label>
                                                <input
                                                    type="number"
                                                    name="port"
                                                    value={formData.port}
                                                    onChange={handleInputChange}
                                                    className="w-full px-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:border-purple-500/50 outline-none text-white font-mono text-sm"
                                                />
                                            </div>

                                            <div>
                                                <button
                                                    type="button"
                                                    onClick={() => testConnection('Telnet')}
                                                    disabled={loadingTelnet}
                                                    className="w-full px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-slate-300 hover:text-white font-bold tracking-wide uppercase text-[10px] transition-all flex justify-center items-center gap-2"
                                                >
                                                    {loadingTelnet ? <Loader2 className="animate-spin" size={14} /> : <RefreshCw size={14} />}
                                                    {loadingTelnet ? 'Establishing Clean Line...' : 'Ping Telnet Node'}
                                                </button>
                                                {telnetResult && (
                                                    <div className={`mt-3 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 p-3 rounded-lg border ${telnetResult.success ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                                                        {telnetResult.success ? <CheckCircle size={14} /> : <XCircle size={14} />}
                                                        {telnetResult.message}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Column 2: SNMP Config */}
                                    <div className="glass-card p-6 rounded-2xl border-blue-500/10 bg-blue-500/5">
                                        <h3 className="font-black text-white mb-6 flex items-center gap-3 uppercase text-xs tracking-widest border-b border-white/5 pb-4">
                                            <span className="p-1.5 bg-blue-500/20 text-blue-400 rounded-lg"><Activity size={14} /></span>
                                            SNMP Protocol
                                        </h3>
                                        <div className="space-y-4">
                                            <div className="space-y-2">
                                                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Port Interface</label>
                                                <input
                                                    type="number"
                                                    name="snmp_port"
                                                    value={formData.snmp_port}
                                                    onChange={handleInputChange}
                                                    className="w-full px-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:border-blue-500/50 outline-none text-white font-mono text-sm"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Community String</label>
                                                <input
                                                    type="text"
                                                    name="snmp_community"
                                                    value={formData.snmp_community}
                                                    onChange={handleInputChange}
                                                    className="w-full px-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:border-blue-500/50 outline-none text-white text-sm"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Version</label>
                                                <select
                                                    name="snmp_version"
                                                    value={formData.snmp_version}
                                                    onChange={handleInputChange}
                                                    className="w-full px-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:border-blue-500/50 outline-none text-white text-sm appearance-none cursor-pointer"
                                                >
                                                    <option className="bg-slate-900">2c</option>
                                                    <option className="bg-slate-900">1</option>
                                                </select>
                                            </div>

                                            <div className="pt-2">
                                                <button
                                                    type="button"
                                                    onClick={() => testConnection('SNMP')}
                                                    disabled={loadingSnmp}
                                                    className="w-full px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-slate-300 hover:text-white font-bold tracking-wide uppercase text-[10px] transition-all flex justify-center items-center gap-2"
                                                >
                                                    {loadingSnmp ? <Loader2 className="animate-spin" size={14} /> : <RefreshCw size={14} />}
                                                    {loadingSnmp ? 'Scanning...' : 'Ping SNMP Node'}
                                                </button>
                                                {snmpResult && (
                                                    <div className={`mt-3 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 p-3 rounded-lg border ${snmpResult.success ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                                                        {snmpResult.success ? <CheckCircle size={14} /> : <XCircle size={14} />}
                                                        {snmpResult.message}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex justify-end gap-3 pt-6 border-t border-white/5">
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
                                        Deploy OLT
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
