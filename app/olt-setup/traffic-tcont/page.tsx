"use client";

import React, { useState, useEffect } from 'react';
import { Settings, Save, RefreshCw, Server, CheckCircle2, AlertCircle, Loader2, Workflow, Database, Layers, ArrowRightLeft } from 'lucide-react';

interface OLT {
    id: number;
    name: string;
    ip_address: string;
    olt_type: string;
    default_tcont_profile?: string;
    default_traffic_profile?: string;
    default_vlan_id?: number;
    default_vlan_profile?: string;
}

export default function OltSettingsPage() {
    const [olts, setOlts] = useState<OLT[]>([]);
    const [selectedOltId, setSelectedOltId] = useState<number | ''>('');
    const [loading, setLoading] = useState(false);
    const [fetchingProfiles, setFetchingProfiles] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    // Profile Options
    const [tcontOptions, setTcontOptions] = useState<string[]>([]);
    const [trafficOptions, setTrafficOptions] = useState<string[]>([]);
    const [vlanProfileOptions, setVlanProfileOptions] = useState<string[]>([]);
    const [vlanIdOptions, setVlanIdOptions] = useState<number[]>([]);

    // Form
    const [form, setForm] = useState({
        default_tcont_profile: '',
        default_traffic_profile: '',
        default_vlan_id: '' as number | '',
        default_vlan_profile: ''
    });

    useEffect(() => {
        fetchOlts();
    }, []);

    const fetchOlts = async () => {
        try {
            const res = await fetch('http://127.0.0.1:8000/olts');
            if (res.ok) {
                const data = await res.json();
                setOlts(data);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleOltSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const id = Number(e.target.value);
        setSelectedOltId(id);
        const olt = olts.find(o => o.id === id);
        if (olt) {
            setForm({
                default_tcont_profile: olt.default_tcont_profile || '',
                default_traffic_profile: olt.default_traffic_profile || '',
                default_vlan_id: olt.default_vlan_id || '',
                default_vlan_profile: olt.default_vlan_profile || ''
            });
            // Reset options when switching OLT until fetched
            setTcontOptions([]);
            setTrafficOptions([]);
            setVlanProfileOptions([]);
            setVlanIdOptions([]);
            setMessage(null);
        } else {
            setSelectedOltId('');
            setForm({
                default_tcont_profile: '',
                default_traffic_profile: '',
                default_vlan_id: '',
                default_vlan_profile: ''
            });
        }
    };

    const fetchProfiles = async () => {
        if (!selectedOltId) return;
        setFetchingProfiles(true);
        setMessage(null);
        try {
            const res = await fetch(`http://127.0.0.1:8000/provisioning/init-data/${selectedOltId}`);

            if (res.ok) {
                const data = await res.json();
                setTcontOptions(data.tcont);
                setTrafficOptions(data.traffic);
                setVlanProfileOptions(data.vlan_profiles);
                setVlanIdOptions(data.vlan_ids);
                setMessage({ type: 'success', text: 'Profiles synchronized successfully' });
            } else {
                setMessage({ type: 'error', text: 'Failed to synchronize profiles' });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Network connection error' });
        } finally {
            setFetchingProfiles(false);
        }
    };

    const handleSave = async () => {
        if (!selectedOltId) return;
        setLoading(true);
        setMessage(null);
        try {
            const res = await fetch(`http://127.0.0.1:8000/olts/${selectedOltId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form)
            });

            if (res.ok) {
                setMessage({ type: 'success', text: 'Configuration saved' });
                fetchOlts(); // Refresh local data
            } else {
                setMessage({ type: 'error', text: 'Failed to save configuration' });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Network error saving configuration' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight uppercase italic relative inline-block">
                        Default <span className="text-purple-500">Profiles</span>
                        <div className="absolute -bottom-2 left-0 w-1/3 h-1 bg-purple-500 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.5)]"></div>
                    </h1>
                    <p className="text-slate-400 font-bold tracking-widest uppercase text-xs mt-2">Set automated provisioning parameters.</p>
                </div>
            </div>

            <div className="glass-card p-8 rounded-[2rem] border border-white/10 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full blur-[60px] -ml-32 -mt-32 pointer-events-none"></div>

                <div className="relative z-10 space-y-8">
                    <div className="relative">
                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Select Target OLT</label>
                        <select
                            value={selectedOltId}
                            onChange={handleOltSelect}
                            className="w-full bg-black/20 border border-white/10 rounded-xl px-5 py-4 text-white focus:bg-white/5 focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 outline-none transition-all appearance-none cursor-pointer text-sm font-medium"
                        >
                            <option value="" className="bg-slate-900 text-slate-500">-- Select System --</option>
                            {olts.map(olt => (
                                <option key={olt.id} value={olt.id} className="bg-slate-900 text-white">{olt.name} ({olt.ip_address})</option>
                            ))}
                        </select>
                        <Server className="absolute right-5 top-1/2 -translate-y-[calc(50%-12px)] text-purple-500/50 pointer-events-none" size={20} />
                    </div>

                    {selectedOltId && (
                        <div className="animate-in fade-in slide-in-from-top-4 duration-300 space-y-8">
                            <div className="flex items-center justify-between p-5 bg-purple-500/5 rounded-2xl border border-purple-500/20">
                                <div className="flex items-center gap-4">
                                    <div className="p-2.5 bg-purple-500/20 rounded-xl text-purple-400">
                                        <Database size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-bold text-white uppercase tracking-wide">Sync Profiles</h3>
                                        <p className="text-slate-400 text-xs">Fetch current profiles from OLT</p>
                                    </div>
                                </div>
                                <button
                                    onClick={fetchProfiles}
                                    disabled={fetchingProfiles}
                                    className="px-5 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl border border-white/10 flex items-center gap-2 transition-all disabled:opacity-50 text-xs font-bold uppercase tracking-wider group"
                                >
                                    {fetchingProfiles ? <Loader2 className="animate-spin" size={14} /> : <RefreshCw size={14} className="group-hover:rotate-180 transition-transform duration-500" />}
                                    {fetchingProfiles ? 'Syncing...' : 'Synchronize'}
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-2">
                                        <ArrowRightLeft size={12} className="text-purple-500" /> TCONT Profile
                                    </label>
                                    {tcontOptions.length > 0 ? (
                                        <select
                                            value={form.default_tcont_profile}
                                            onChange={e => setForm({ ...form, default_tcont_profile: e.target.value })}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 outline-none text-sm appearance-none cursor-pointer"
                                        >
                                            <option value="" className="bg-slate-900">-- Default --</option>
                                            {tcontOptions.map(opt => <option key={opt} value={opt} className="bg-slate-900">{opt}</option>)}
                                        </select>
                                    ) : (
                                        <input
                                            type="text"
                                            value={form.default_tcont_profile}
                                            onChange={e => setForm({ ...form, default_tcont_profile: e.target.value })}
                                            placeholder="e.g. 100M"
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-purple-500/50 outline-none text-sm placeholder-slate-600"
                                        />
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-2">
                                        <Workflow size={12} className="text-purple-500" /> Traffic Profile
                                    </label>
                                    {trafficOptions.length > 0 ? (
                                        <select
                                            value={form.default_traffic_profile}
                                            onChange={e => setForm({ ...form, default_traffic_profile: e.target.value })}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 outline-none text-sm appearance-none cursor-pointer"
                                        >
                                            <option value="" className="bg-slate-900">-- None --</option>
                                            {trafficOptions.map(opt => <option key={opt} value={opt} className="bg-slate-900">{opt}</option>)}
                                        </select>
                                    ) : (
                                        <input
                                            type="text"
                                            value={form.default_traffic_profile}
                                            onChange={e => setForm({ ...form, default_traffic_profile: e.target.value })}
                                            placeholder="e.g. 100M"
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-purple-500/50 outline-none text-sm placeholder-slate-600"
                                        />
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-2">
                                        <Layers size={12} className="text-purple-500" /> VLAN Profile
                                    </label>
                                    {vlanProfileOptions.length > 0 ? (
                                        <select
                                            value={form.default_vlan_profile}
                                            onChange={e => setForm({ ...form, default_vlan_profile: e.target.value })}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 outline-none text-sm appearance-none cursor-pointer"
                                        >
                                            <option value="" className="bg-slate-900">-- None --</option>
                                            {vlanProfileOptions.map(opt => <option key={opt} value={opt} className="bg-slate-900">{opt}</option>)}
                                        </select>
                                    ) : (
                                        <input
                                            type="text"
                                            value={form.default_vlan_profile}
                                            onChange={e => setForm({ ...form, default_vlan_profile: e.target.value })}
                                            placeholder="e.g. PPPOE"
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-purple-500/50 outline-none text-sm placeholder-slate-600"
                                        />
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-2">
                                        <Settings size={12} className="text-purple-500" /> VLAN ID
                                    </label>
                                    {vlanIdOptions.length > 0 ? (
                                        <select
                                            value={form.default_vlan_id}
                                            onChange={e => setForm({ ...form, default_vlan_id: Number(e.target.value) })}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 outline-none text-sm appearance-none cursor-pointer"
                                        >
                                            <option value="" className="bg-slate-900">-- None --</option>
                                            {vlanIdOptions.map(opt => <option key={opt} value={opt} className="bg-slate-900">{opt}</option>)}
                                        </select>
                                    ) : (
                                        <input
                                            type="number"
                                            value={form.default_vlan_id}
                                            onChange={e => setForm({ ...form, default_vlan_id: Number(e.target.value) })}
                                            placeholder="e.g. 100"
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-purple-500/50 outline-none text-sm placeholder-slate-600"
                                        />
                                    )}
                                </div>
                            </div>

                            {message && (
                                <div className={`p-4 rounded-xl flex items-center gap-3 border ${message.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                                    {message.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                                    <span className="text-xs font-bold uppercase tracking-wide">{message.text}</span>
                                </div>
                            )}

                            <div className="flex justify-end pt-4 border-t border-white/5">
                                <button
                                    onClick={handleSave}
                                    disabled={loading}
                                    className="px-8 py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold shadow-[0_0_20px_rgba(147,51,234,0.3)] hover:shadow-[0_0_30px_rgba(147,51,234,0.5)] transition-all flex items-center gap-2 disabled:opacity-50 uppercase tracking-wider text-xs"
                                >
                                    {loading ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
                                    {loading ? 'Saving Parameters...' : 'Save Parameters'}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
