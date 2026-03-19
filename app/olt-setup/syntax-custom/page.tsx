"use client";

import React, { useState, useEffect } from 'react';
import { Settings2, Save, Server, CheckCircle2, AlertCircle, Loader2, Code, Terminal, ChevronRight } from 'lucide-react';

interface OLT {
    id: number;
    name: string;
    ip_address: string;
    provisioning_syntax?: string;
}

export default function SyntaxCustomPage() {
    const [olts, setOlts] = useState<OLT[]>([]);
    const [selectedOltId, setSelectedOltId] = useState<number | ''>('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
    const [syntax, setSyntax] = useState('');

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
            setSyntax(olt.provisioning_syntax || '');
            setMessage(null);
        } else {
            setSelectedOltId('');
            setSyntax('');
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
                body: JSON.stringify({ provisioning_syntax: syntax })
            });

            if (res.ok) {
                setMessage({ type: 'success', text: 'Syntax saved successfully' });
                fetchOlts(); // Refresh local data
            } else {
                setMessage({ type: 'error', text: 'Failed to save syntax' });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Network error saving syntax' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight uppercase italic relative inline-block">
                        Command <span className="text-purple-500">Syntax</span>
                        <div className="absolute -bottom-2 left-0 w-1/3 h-1 bg-purple-500 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.5)]"></div>
                    </h1>
                    <p className="text-slate-400 font-bold tracking-widest uppercase text-xs mt-2">Customize Telnet command sequences.</p>
                </div>
            </div>

            <div className="glass-card p-8 rounded-[2rem] border border-white/10 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 rounded-full blur-[60px] -mr-32 -mt-32 pointer-events-none"></div>

                <div className="mb-8 relative z-10">
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Select Target OLT</label>
                    <div className="relative">
                        <select
                            value={selectedOltId}
                            onChange={handleOltSelect}
                            className="w-full bg-black/20 border border-white/10 rounded-xl px-5 py-4 text-white focus:bg-white/5 focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 outline-none transition-all appearance-none cursor-pointer text-sm font-medium"
                        >
                            <option value="" className="bg-slate-900 text-slate-500">-- Select OLT to Configure --</option>
                            {olts.map(olt => (
                                <option key={olt.id} value={olt.id} className="bg-slate-900 text-white">{olt.name} ({olt.ip_address})</option>
                            ))}
                        </select>
                        <ChevronRight className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none rotate-90" size={16} />
                    </div>
                </div>

                {selectedOltId && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-300 relative z-10">
                        <div className="p-5 bg-purple-500/5 rounded-2xl border border-purple-500/20 flex flex-col md:flex-row gap-4 items-start">
                            <div className="p-2 bg-purple-500/10 rounded-lg text-purple-400 mt-1">
                                <Terminal size={20} />
                            </div>
                            <div className="flex-1">
                                <p className="text-[10px] font-black text-purple-400 uppercase tracking-widest mb-3">Available Variable Placeholders</p>
                                <div className="flex flex-wrap gap-2">
                                    {["interface", "onu_id", "sn", "name", "username", "password", "tcont_profile", "traffic_profile", "vlan_id", "vlan_profile", "service_desc"].map(key => (
                                        <code key={key} className="px-2 py-1 bg-black/40 border border-white/10 rounded-md text-[10px] font-mono text-purple-300 font-bold hover:bg-purple-500/20 hover:border-purple-500/30 transition-colors cursor-help" title={`Use {{${key}}} in your syntax`}>
                                            {"{{" + key + "}}"}
                                        </code>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="relative group">
                            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-2xl blur opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                            <div className="relative bg-[#0d0d0d] rounded-2xl border border-white/10 overflow-hidden shadow-2xl">
                                <div className="flex items-center gap-2 px-4 py-2 bg-white/5 border-b border-white/5">
                                    <div className="flex gap-1.5">
                                        <div className="w-2.5 h-2.5 rounded-full bg-red-500/50"></div>
                                        <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50"></div>
                                        <div className="w-2.5 h-2.5 rounded-full bg-green-500/50"></div>
                                    </div>
                                    <span className="text-[10px] font-mono text-slate-500 ml-2">provisioning_syntax.sh</span>
                                </div>
                                <textarea
                                    value={syntax}
                                    onChange={e => setSyntax(e.target.value)}
                                    rows={15}
                                    className="w-full font-mono text-sm bg-transparent text-slate-300 px-6 py-6 focus:outline-none placeholder-slate-700 resize-y"
                                    placeholder={"conf t\ninterface gpon-olt_{{interface}}\nonu {{onu_id}} type ALL sn {{sn}}\nexit\n..."}
                                    spellCheck={false}
                                />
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
                                {loading ? 'Saving Procedure...' : 'Save Configuration'}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
