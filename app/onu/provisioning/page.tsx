"use client";

import React, { useState, useEffect } from 'react';
import { Wifi, Loader2, Scan, AlertCircle, CheckCircle2, ChevronDown, ChevronUp, Settings2, Server, Globe, Activity } from 'lucide-react';
import Pagination from "@/components/Pagination";

interface OLT {
    id: number;
    name: string;
    ip_address: string;
    olt_type: string;
}

interface UncfgOnu {
    olt_id: number;
    olt_name: string;
    olt_ip: string;
    onu_index: string;
    sn: string;
    state: string;
}

export default function OnuProvisioningPage() {
    const [olts, setOlts] = useState<OLT[]>([]);
    const [uncfgOnus, setUncfgOnus] = useState<UncfgOnu[]>([]);
    const [loading, setLoading] = useState(false);
    const [scannedCount, setScannedCount] = useState(0);

    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    // Provisioning State
    const [isProvisionModalOpen, setIsProvisionModalOpen] = useState(false);
    const [selectedOnu, setSelectedOnu] = useState<UncfgOnu | null>(null);
    const [provisionLoading, setProvisionLoading] = useState(false);
    const [provisionLog, setProvisionLog] = useState<string | null>(null);
    const [onuIdStatus, setOnuIdStatus] = useState<'AVAILABLE' | 'FULL' | 'LOADING' | null>(null);
    const [tcontProfiles, setTcontProfiles] = useState<string[]>([]);
    const [trafficProfiles, setTrafficProfiles] = useState<string[]>([]);
    const [vlanProfiles, setVlanProfiles] = useState<string[]>([]);
    const [vlanIds, setVlanIds] = useState<number[]>([]);

    // Locked State for Defaults
    const [lockedFields, setLockedFields] = useState({
        tcont: false,
        traffic: false,
        vlan_id: false,
        vlan_profile: false
    });

    // Advanced Settings Toggle
    const [showAdvanced, setShowAdvanced] = useState(false);

    // Success Modal State
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [successDetails, setSuccessDetails] = useState<{ onu_index: string, onu_id: number, olt_name: string } | null>(null);

    // Form State
    const [provForm, setProvForm] = useState({
        onu_id: '',
        name: '',
        username: '',
        password: '',
        onu_type: 'ALL',
        tcont_profile: 'default',
        service_name: 'default',
        service_desc: 'HSD_INTERNET',
        traffic_profile: 'default',
        vlan_id: 1,
        vlan_profile: 'PPPOE'
    });

    useEffect(() => {
        fetchOlts();
    }, []);

    const fetchOlts = async () => {
        try {
            const res = await fetch('/api/backend/olts');
            if (res.ok) {
                const data = await res.json();
                setOlts(data);
            }
        } catch (error) {
            console.error("Failed to fetch OLTs", error);
        }
    };

    const handleScanAll = async () => {
        setLoading(true);
        setUncfgOnus([]);
        setScannedCount(0);

        let allUncfgOnus: UncfgOnu[] = [];

        const scanPromises = olts.map(async (olt) => {
            try {
                const res = await fetch(`/api/backend/provisioning/uncfg/${olt.id}`);
                if (res.ok) {
                    const data = await res.json();
                    const taggedData = data.map((item: any) => ({
                        ...item,
                        olt_id: olt.id,
                        olt_name: olt.name,
                        olt_ip: olt.ip_address
                    }));
                    return taggedData;
                }
                return [];
            } catch (error) {
                console.error(`Failed to scan OLT ${olt.name}`, error);
                return [];
            } finally {
                setScannedCount(prev => prev + 1);
            }
        });

        const results = await Promise.all(scanPromises);

        results.forEach(batch => {
            allUncfgOnus = [...allUncfgOnus, ...batch];
        });

        setUncfgOnus(allUncfgOnus);
        setLoading(false);
    };

    const openProvisionModal = async (onu: UncfgOnu) => {
        setSelectedOnu(onu);
        setProvForm({
            onu_id: '',
            name: '',
            username: '',
            password: '',
            onu_type: 'ALL',
            tcont_profile: 'default',
            service_name: 'default',
            service_desc: 'HSD_INTERNET',
            traffic_profile: 'default',
            vlan_id: 1,
            vlan_profile: 'PPPOE'
        });
        setProvisionLog(null);
        setOnuIdStatus('LOADING');
        setIsProvisionModalOpen(true);

        try {
            const res = await fetch(`/api/backend/provisioning/init-data/${onu.olt_id}?interface=${encodeURIComponent(onu.onu_index)}`);
            if (res.ok) {
                const data = await res.json();

                if (data.id_status === 'FULL') {
                    setOnuIdStatus('FULL');
                    setProvForm(prev => ({ ...prev, onu_id: '' }));
                } else {
                    setOnuIdStatus('AVAILABLE');
                    setProvForm(prev => ({ ...prev, onu_id: data.next_id }));
                }

                setTcontProfiles(data.tcont);
                setTrafficProfiles(data.traffic);
                setVlanProfiles(data.vlan_profiles);
                setVlanIds(data.vlan_ids);

                if (data.defaults) {
                    const d = data.defaults;
                    setProvForm(prev => ({
                        ...prev,
                        tcont_profile: d.tcont || prev.tcont_profile,
                        traffic_profile: d.traffic || prev.traffic_profile,
                        vlan_id: d.vlan_id || prev.vlan_id,
                        vlan_profile: d.vlan_profile || prev.vlan_profile
                    }));
                    setLockedFields({
                        tcont: !!d.tcont,
                        traffic: !!d.traffic,
                        vlan_id: !!d.vlan_id,
                        vlan_profile: !!d.vlan_profile
                    });
                } else {
                    setLockedFields({ tcont: false, traffic: false, vlan_id: false, vlan_profile: false });
                }

                if (data.vlan_ids && data.vlan_ids.length > 0 && !data.defaults?.vlan_id) {
                    setProvForm(prev => ({ ...prev, vlan_id: data.vlan_ids[0] }));
                }
            } else {
                setOnuIdStatus(null);
            }
        } catch (error) {
            console.error("Failed to fetch init data", error);
            setOnuIdStatus(null);
        }
    };

    const handleProvChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setProvForm(prev => ({ ...prev, [name]: value }));
    };

    const handleProvisionSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedOnu) return;

        setProvisionLoading(true);
        setProvisionLog(null);

        try {
            const payload = {
                olt_id: selectedOnu.olt_id,
                onu_index: selectedOnu.onu_index,
                sn: selectedOnu.sn,
                ...provForm,
                onu_id: parseInt(provForm.onu_id)
            };

            const res = await fetch('/api/backend/provisioning/configure', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const data = await res.json();
            if (res.ok) {
                setIsProvisionModalOpen(false);
                setSuccessDetails({
                    onu_index: `${selectedOnu.onu_index.split(':')[0]}:${payload.onu_id}`,
                    onu_id: payload.onu_id,
                    olt_name: selectedOnu.olt_name
                });
                setShowSuccessModal(true);
                handleScanAll();
            } else {
                setProvisionLog("Error: " + (data.detail || "Provisioning failed"));
            }

        } catch (error) {
            setProvisionLog("Network Error: " + String(error));
        } finally {
            setProvisionLoading(false);
        }
    };

    // Pagination Logic
    const totalPages = Math.ceil(uncfgOnus.length / rowsPerPage);
    const currentOnus = uncfgOnus.slice(
        (currentPage - 1) * rowsPerPage,
        currentPage * rowsPerPage
    );

    useEffect(() => {
        setCurrentPage(1);
    }, [uncfgOnus.length, rowsPerPage]);

    return (
        <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight uppercase italic relative inline-block">
                        ONU <span className="text-purple-500">Provisioning</span>
                        <div className="absolute -bottom-2 left-0 w-1/3 h-1 bg-purple-500 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.5)]"></div>
                    </h1>
                    <p className="text-slate-400 font-bold tracking-widest uppercase text-xs mt-2">Auto-detect and configure new ONUs.</p>
                </div>
            </div>

            <div className="glass-card p-6 rounded-2xl border border-white/10 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none"></div>

                <div className="flex flex-col md:flex-row gap-6 items-center justify-between relative z-10">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-purple-500/10 text-purple-400 rounded-xl border border-purple-500/20">
                            <Server size={24} />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-white uppercase tracking-wider">OLT Scanner</h2>
                            <p className="text-slate-400 text-xs font-medium">Scan {olts.length} connected OLTs for unconfigured devices.</p>
                        </div>
                    </div>
                    <button
                        onClick={handleScanAll}
                        disabled={loading || olts.length === 0}
                        className="px-6 py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold shadow-[0_0_20px_rgba(147,51,234,0.3)] hover:shadow-[0_0_30px_rgba(147,51,234,0.5)] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 uppercase tracking-wider text-xs"
                    >
                        {loading ? <Loader2 className="animate-spin" size={16} /> : <Scan size={16} />}
                        {loading ? `Scanning (${scannedCount}/${olts.length})...` : 'Start Scan'}
                    </button>
                </div>
            </div>

            {/* Results Table */}
            <div className="glass-card rounded-[2rem] overflow-hidden border-purple-500/10">
                <div className="px-8 py-6 border-b border-white/10 flex justify-between items-center bg-black/20">
                    <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                        <Activity size={14} className="text-purple-500" />
                        Scan Results
                    </h3>
                    <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-xs font-bold text-white">
                        Found: {uncfgOnus.length} Devices
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-white/[0.02] border-b border-white/[0.05]">
                            <tr>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">OLT Source</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Interface</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Serial Number</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">State</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.03]">
                            {uncfgOnus.length > 0 ? (
                                currentOnus.map((onu, idx) => (
                                    <tr key={idx} className="hover:bg-white/[0.02] transition-colors group">
                                        <td className="px-8 py-5">
                                            <div>
                                                <div className="font-bold text-white">{onu.olt_name}</div>
                                                <div className="text-[10px] text-slate-500 font-mono mt-1">{onu.olt_ip}</div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5 font-mono text-xs text-purple-300 font-bold">{onu.onu_index}</td>
                                        <td className="px-8 py-5 font-mono text-xs text-slate-300">{onu.sn}</td>
                                        <td className="px-8 py-5">
                                            <span className="px-3 py-1 rounded-lg bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 text-[10px] font-bold uppercase tracking-wider">
                                                {onu.state}
                                            </span>
                                        </td>
                                        <td className="px-8 py-5 text-right">
                                            <button
                                                onClick={() => openProvisionModal(onu)}
                                                className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-bold shadow-[0_0_10px_rgba(147,51,234,0.3)] hover:shadow-[0_0_20px_rgba(147,51,234,0.5)] transition-all uppercase tracking-wider text-[10px]"
                                            >
                                                Provision
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="px-8 py-12 text-center text-slate-500 font-medium italic">
                                        {loading ? "Scanning in progress..." : "No unconfigured ONUs found."}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                {uncfgOnus.length > 0 && (
                    <div className="px-8 py-4 bg-black/20 border-t border-white/5">
                        <Pagination
                            currentPage={currentPage}
                            totalPages={totalPages}
                            onPageChange={setCurrentPage}
                            rowsPerPage={rowsPerPage}
                            onRowsPerPageChange={setRowsPerPage}
                            totalItems={uncfgOnus.length}
                        />
                    </div>
                )}
            </div>

            {/* Provision Modal */}
            {isProvisionModalOpen && selectedOnu && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
                    <div className="glass-card w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[2rem] border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] relative">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-blue-500 to-purple-500"></div>

                        <form onSubmit={handleProvisionSubmit}>
                            <div className="p-6 border-b border-white/10 bg-black/40 sticky top-0 z-20 backdrop-blur-xl flex justify-between items-center">
                                <div>
                                    <h2 className="text-xl font-black text-white uppercase italic tracking-wider">Provision Device</h2>
                                    <p className="text-xs font-mono text-purple-400 mt-1">{selectedOnu.sn}</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setIsProvisionModalOpen(false)}
                                        className="text-slate-400 hover:text-white text-xs font-bold uppercase tracking-wider transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={provisionLoading}
                                        className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] transition-all uppercase tracking-wider text-xs flex items-center gap-2 disabled:opacity-50"
                                    >
                                        {provisionLoading ? <Loader2 className="animate-spin" size={14} /> : <CheckCircle2 size={14} />}
                                        {provisionLoading ? 'Configuring...' : 'Execute'}
                                    </button>
                                </div>
                            </div>

                            <div className="p-8 space-y-6">
                                {/* Section 1: Customer & Auth */}
                                <div className="bg-white/5 p-6 rounded-2xl border border-white/10 space-y-4">
                                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-4 border-b border-white/5 pb-2">
                                        <div className="w-1.5 h-4 bg-purple-500 rounded-full"></div>
                                        Subscriber Detail
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="col-span-2">
                                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Customer Name</label>
                                            <input
                                                type="text"
                                                name="name"
                                                value={provForm.name}
                                                onChange={handleProvChange}
                                                className="w-full px-4 py-2.5 bg-black/20 border border-white/10 rounded-xl focus:bg-white/5 focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 outline-none transition-all text-white text-sm font-medium placeholder-slate-600"
                                                placeholder="e.g. BKR_001_LASKAR"
                                                required
                                            />
                                        </div>
                                        <div className="col-span-2">
                                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Description</label>
                                            <input
                                                type="text"
                                                name="service_desc"
                                                value={provForm.service_desc}
                                                onChange={handleProvChange}
                                                className="w-full px-4 py-2.5 bg-black/20 border border-white/10 rounded-xl focus:bg-white/5 focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 outline-none transition-all text-white text-sm font-medium placeholder-slate-600"
                                                placeholder="e.g. HSD_INTERNET"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">PPPoE Username</label>
                                            <input
                                                type="text"
                                                name="username"
                                                value={provForm.username}
                                                onChange={handleProvChange}
                                                className="w-full px-4 py-2.5 bg-black/20 border border-white/10 rounded-xl focus:bg-white/5 focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 outline-none transition-all text-white text-sm font-medium"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">PPPoE Password</label>
                                            <input
                                                type="text"
                                                name="password"
                                                value={provForm.password}
                                                onChange={handleProvChange}
                                                className="w-full px-4 py-2.5 bg-black/20 border border-white/10 rounded-xl focus:bg-white/5 focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 outline-none transition-all text-white text-sm font-medium"
                                                required
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Section 2: Device Info */}
                                <div className="bg-white/5 p-6 rounded-2xl border border-white/10 space-y-4">
                                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-4 border-b border-white/5 pb-2">
                                        <div className="w-1.5 h-4 bg-emerald-500 rounded-full"></div>
                                        Device Configuration
                                    </h3>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Interface</label>
                                            <input
                                                type="text"
                                                value={selectedOnu.onu_index}
                                                disabled
                                                className="w-full px-4 py-2.5 bg-white/5 border border-white/5 rounded-xl text-slate-400 text-sm font-mono cursor-not-allowed"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-bold text-emerald-400 uppercase tracking-widest mb-1">ONU ID</label>
                                            <input
                                                type="number"
                                                name="onu_id"
                                                value={onuIdStatus === 'FULL' ? '' : provForm.onu_id}
                                                onChange={handleProvChange}
                                                className={`w-full px-4 py-2.5 border rounded-xl text-sm font-bold tracking-wider outline-none transition-all
                                                    ${onuIdStatus === 'AVAILABLE' ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.2)]' : ''}
                                                    ${onuIdStatus === 'FULL' ? 'border-red-500/50 bg-red-500/10 text-red-400' : ''}
                                                    ${!onuIdStatus ? 'bg-white/5 border-white/10 text-white' : ''}
                                                `}
                                                placeholder={onuIdStatus === 'LOADING' ? '...' : (onuIdStatus === 'FULL' ? 'FULL' : '3')}
                                                required={onuIdStatus !== 'FULL'}
                                                readOnly={true}
                                                disabled={true}
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Section 3: Advanced */}
                                <div>
                                    <button
                                        type="button"
                                        onClick={() => setShowAdvanced(!showAdvanced)}
                                        className="flex items-center gap-2 text-purple-400 font-bold text-xs uppercase tracking-widest hover:text-purple-300 transition-colors"
                                    >
                                        <Settings2 size={14} />
                                        <span>Advanced Settings</span>
                                        {showAdvanced ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                    </button>

                                    {showAdvanced && (
                                        <div className="mt-4 animate-in fade-in slide-in-from-top-2 duration-300 space-y-4 p-6 bg-purple-500/5 rounded-2xl border border-purple-500/20">
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="block text-[10px] font-bold text-purple-300/70 uppercase tracking-widest mb-1">TCont Profile</label>
                                                    <select
                                                        name="tcont_profile"
                                                        value={provForm.tcont_profile}
                                                        onChange={handleProvChange}
                                                        disabled={lockedFields.tcont}
                                                        className={`w-full px-4 py-2.5 rounded-xl text-sm font-medium border outline-none transition-all appearance-none cursor-pointer ${lockedFields.tcont
                                                                ? 'bg-white/5 border-white/5 text-slate-500 cursor-not-allowed'
                                                                : 'bg-black/20 border-purple-500/30 text-white focus:border-purple-500 focus:bg-purple-500/10'
                                                            }`}
                                                    >
                                                        {tcontProfiles.length > 0 ? (
                                                            tcontProfiles.map(p => <option className="bg-slate-900" key={p} value={p}>{p}</option>)
                                                        ) : (
                                                            <option className="bg-slate-900" value="default">default</option>
                                                        )}
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="block text-[10px] font-bold text-purple-300/70 uppercase tracking-widest mb-1">Traffic Profile</label>
                                                    <select
                                                        name="traffic_profile"
                                                        value={provForm.traffic_profile}
                                                        onChange={handleProvChange}
                                                        disabled={lockedFields.traffic}
                                                        className={`w-full px-4 py-2.5 rounded-xl text-sm font-medium border outline-none transition-all appearance-none cursor-pointer ${lockedFields.traffic
                                                                ? 'bg-white/5 border-white/5 text-slate-500 cursor-not-allowed'
                                                                : 'bg-black/20 border-purple-500/30 text-white focus:border-purple-500 focus:bg-purple-500/10'
                                                            }`}
                                                    >
                                                        {trafficProfiles.map(p => <option className="bg-slate-900" key={p} value={p}>{p}</option>)}
                                                    </select>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="block text-[10px] font-bold text-purple-300/70 uppercase tracking-widest mb-1">VLAN ID</label>
                                                    <select
                                                        name="vlan_id"
                                                        value={provForm.vlan_id}
                                                        onChange={handleProvChange}
                                                        disabled={lockedFields.vlan_id}
                                                        className={`w-full px-4 py-2.5 rounded-xl text-sm font-medium border outline-none transition-all appearance-none cursor-pointer ${lockedFields.vlan_id
                                                                ? 'bg-white/5 border-white/5 text-slate-500 cursor-not-allowed'
                                                                : 'bg-black/20 border-purple-500/30 text-white focus:border-purple-500 focus:bg-purple-500/10'
                                                            }`}
                                                    >
                                                        {vlanIds.map(v => <option className="bg-slate-900" key={v} value={v}>{v}</option>)}
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="block text-[10px] font-bold text-purple-300/70 uppercase tracking-widest mb-1">VLAN Profile</label>
                                                    <select
                                                        name="vlan_profile"
                                                        value={provForm.vlan_profile}
                                                        onChange={handleProvChange}
                                                        disabled={lockedFields.vlan_profile}
                                                        className={`w-full px-4 py-2.5 rounded-xl text-sm font-medium border outline-none transition-all appearance-none cursor-pointer ${lockedFields.vlan_profile
                                                                ? 'bg-white/5 border-white/5 text-slate-500 cursor-not-allowed'
                                                                : 'bg-black/20 border-purple-500/30 text-white focus:border-purple-500 focus:bg-purple-500/10'
                                                            }`}
                                                    >
                                                        {vlanProfiles.map(p => <option className="bg-slate-900" key={p} value={p}>{p}</option>)}
                                                    </select>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Logs Area */}
                            {provisionLog && !provisionLog.startsWith("Success") && (
                                <div className="px-8 pb-8">
                                    <div className="p-4 rounded-xl border bg-red-500/10 border-red-500/20 flex gap-4 items-start">
                                        <div className="p-2 bg-red-500/10 rounded-lg text-red-500">
                                            <AlertCircle size={20} />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-red-400 text-sm uppercase tracking-wide mb-1">Provisioning Failed</h3>
                                            <p className="text-xs text-red-300/80 font-mono whitespace-pre-wrap">{provisionLog.replace("Error: ", "")}</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </form>
                    </div>
                </div>
            )}

            {/* Success Modal */}
            {showSuccessModal && successDetails && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[60] flex items-center justify-center p-4 animate-in fade-in duration-300">
                    <div className="glass-card w-full max-w-sm p-8 rounded-[2rem] border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] relative overflow-hidden text-center">
                        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-500 via-green-500 to-emerald-500"></div>

                        <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(16,185,129,0.2)] border border-emerald-500/20">
                            <CheckCircle2 size={40} className="text-emerald-500" />
                        </div>

                        <h2 className="text-2xl font-black text-white uppercase italic tracking-wider mb-2">Success!</h2>
                        <p className="text-slate-400 text-sm mb-8 font-medium">Provisioning completed successfully.</p>

                        <div className="bg-white/5 rounded-xl p-5 mb-8 border border-white/5 space-y-3">
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-slate-500 font-bold uppercase text-[10px] tracking-wider">OLT</span>
                                <span className="text-white font-bold">{successDetails.olt_name}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-slate-500 font-bold uppercase text-[10px] tracking-wider">Index</span>
                                <span className="text-purple-400 font-mono font-bold">{successDetails.onu_index}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-slate-500 font-bold uppercase text-[10px] tracking-wider">New ID</span>
                                <span className="text-emerald-400 font-mono font-bold text-lg">#{successDetails.onu_id}</span>
                            </div>
                        </div>

                        <button
                            onClick={() => setShowSuccessModal(false)}
                            className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] transition-all uppercase tracking-wider text-xs"
                        >
                            Return to Dashboard
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
