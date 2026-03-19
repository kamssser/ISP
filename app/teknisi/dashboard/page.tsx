"use client";

import React, { useState, useEffect } from "react";
import {
    LayoutDashboard,
    ClipboardList,
    CheckCircle2,
    Clock,
    UserCheck,
    History,
    Activity,
    AlertCircle,
    ChevronRight,
    Search,
    Users
} from "lucide-react";
import { cn } from "@/lib/utils";
import Pagination from "@/components/Pagination";

interface Stats {
    total_jobs: number;
    new_jobs: number;
    process_jobs: number;
    done_jobs: number;
    daily_done_jobs: number;
    total_technicians: number;
    active_technicians: number;
}

interface ActivityLog {
    id: number;
    action: string;
    details: string;
    category: string;
    created_at: string;
    technician?: {
        name: string;
    };
}

interface TechnicianPerformance {
    id: number;
    name: string;
    pending_jobs: number;
    process_jobs: number;
    problem_jobs: number;
    done_jobs: number;
    total_jobs: number;
}

export default function TechnicianDashboard() {
    const [stats, setStats] = useState<Stats | null>(null);
    const [logs, setLogs] = useState<ActivityLog[]>([]);
    const [performances, setPerformances] = useState<TechnicianPerformance[]>([]);
    const [loading, setLoading] = useState(true);

    // Performance Pagination State
    const [perfPage, setPerfPage] = useState(1);
    const [perfRowsPerPage, setPerfRowsPerPage] = useState(5);

    const API_URL = "http://localhost:8000";

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [statsRes, logsRes, perfRes] = await Promise.all([
                    fetch(`${API_URL}/teknisi/dashboard/stats`),
                    fetch(`${API_URL}/teknisi/dashboard/logs`),
                    fetch(`${API_URL}/teknisi/dashboard/performances`)
                ]);

                if (statsRes.ok && logsRes.ok && perfRes.ok) {
                    const statsData = await statsRes.json();
                    const logsData = await logsRes.json();
                    const perfData = await perfRes.json();
                    setStats(statsData);
                    setLogs(logsData);
                    setPerformances(perfData);
                }
            } catch (error) {
                console.error("Failed to fetch dashboard data", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
        // Refresh every 30 seconds
        const interval = setInterval(fetchData, 30000);
        return () => clearInterval(interval);
    }, []);

    const statCards = [
        {
            label: "Total Jobs",
            value: stats?.total_jobs || 0,
            icon: ClipboardList,
            color: "fuchsia",
            sub: "All time assigned"
        },
        {
            label: "Pending",
            value: stats?.new_jobs || 0,
            icon: AlertCircle,
            color: "amber",
            sub: "Waiting for assignment"
        },
        {
            label: "In Progress",
            value: stats?.process_jobs || 0,
            icon: Clock,
            color: "purple",
            sub: "Actively being worked"
        },
        {
            label: "Completed",
            value: stats?.done_jobs || 0,
            icon: CheckCircle2,
            color: "green",
            sub: "Successfully finalized"
        },
    ];

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-fuchsia-600"></div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 overflow-hidden">
                <div className="relative group">
                    <div className="absolute -inset-1 bg-gradient-to-r from-fuchsia-600 to-purple-600 rounded-lg blur opacity-10 group-hover:opacity-20 transition duration-1000 group-hover:duration-200"></div>
                    <div className="relative">
                        <h1 className="text-4xl font-black text-white tracking-widest flex items-center gap-4">
                            <LayoutDashboard className="text-fuchsia-500 drop-shadow-[0_0_8px_rgba(217,70,239,0.6)]" size={40} />
                            TECH-OPS <span className="text-fuchsia-500">X</span>
                        </h1>
                        <p className="text-slate-500 mt-2 font-medium tracking-wide uppercase text-[10px] ml-14">Centralized Command & Control Matrix</p>
                    </div>
                </div>
                <div className="flex items-center gap-3 bg-white/[0.03] border border-white/[0.05] px-5 py-2.5 rounded-2xl backdrop-blur-xl shrink-0 group hover:border-fuchsia-500/30 transition-all">
                    <div className="h-2 w-2 rounded-full bg-fuchsia-500 animate-[pulse_2s_infinite] shadow-[0_0_10px_rgba(217,70,239,0.8)]" />
                    <span className="text-[10px] font-black tracking-widest text-slate-400 group-hover:text-fuchsia-400 transition-colors uppercase">Network Live Feed</span>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((card) => (
                    <div key={card.label} className="glass-card glass-card-hover p-6 rounded-3xl relative group overflow-hidden">
                        <div className={cn(
                            "absolute -top-12 -right-12 w-32 h-32 rounded-full blur-3xl opacity-10 group-hover:opacity-20 transition-all duration-500",
                            card.color === 'fuchsia' ? "bg-fuchsia-600" :
                                card.color === 'amber' ? "bg-amber-600" :
                                    card.color === 'purple' ? "bg-purple-600" : "bg-green-600"
                        )} />

                        <div className="flex justify-between items-start mb-6">
                            <div className={cn(
                                "p-3.5 rounded-2xl border transition-all duration-500 group-hover:scale-110",
                                card.color === 'fuchsia' ? "bg-fuchsia-500/5 border-fuchsia-500/20 text-fuchsia-400 shadow-[0_0_15px_rgba(217,70,239,0.1)]" :
                                    card.color === 'amber' ? "bg-amber-500/5 border-amber-500/20 text-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.1)]" :
                                        card.color === 'purple' ? "bg-purple-500/5 border-purple-500/20 text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.1)]" :
                                            "bg-emerald-500/5 border-emerald-500/20 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.1)]"
                            )}>
                                <card.icon size={24} />
                            </div>
                        </div>
                        <div>
                            <p className="text-3xl font-black text-white mb-1 group-hover:text-fuchsia-400 transition-colors">{card.value}</p>
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">{card.label}</p>
                            <p className="text-[10px] text-slate-600 mt-2 font-medium italic">{card.sub}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content (Wide Column) */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Technician List */}
                    <div className="glass-card rounded-3xl overflow-hidden group">
                        <div className="p-6 border-b border-white/[0.05] flex items-center justify-between bg-white/[0.02]">
                            <h2 className="text-lg font-black text-white flex items-center gap-3 tracking-widest uppercase italic">
                                <Users size={22} className="text-fuchsia-500" />
                                Technician Performance
                            </h2>
                        </div>

                        <div className="p-0 overflow-x-auto overflow-hidden">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-black/40 text-[9px] uppercase tracking-[0.3em] text-slate-500 font-black border-b border-white/[0.05]">
                                    <tr>
                                        <th className="px-8 py-4">Technician</th>
                                        <th className="px-4 py-4 text-center">Process</th>
                                        <th className="px-4 py-4 text-center">Pending</th>
                                        <th className="px-4 py-4 text-center">Problem</th>
                                        <th className="px-4 py-4 text-center">Done</th>
                                        <th className="px-8 py-4 text-right">Total</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/[0.03]">
                                    {performances
                                        .slice((perfPage - 1) * perfRowsPerPage, perfPage * perfRowsPerPage)
                                        .map((tech) => (
                                            <tr key={tech.id} className="hover:bg-white/[0.03] transition-all group/row">
                                                <td className="px-8 py-5">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-10 h-10 rounded-xl bg-fuchsia-600/10 border border-fuchsia-500/20 text-fuchsia-400 flex items-center justify-center font-black text-sm uppercase shadow-inner group-hover/row:shadow-fuchsia-500/20 transition-all">
                                                            {tech.name.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <div className="font-black text-slate-200 text-sm tracking-tight group-hover/row:text-fuchsia-400 transition-colors uppercase italic">{tech.name}</div>
                                                            <div className="text-[9px] text-slate-500 font-black tracking-widest mt-1">AX_ID: {tech.id}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-5 text-center">
                                                    <div className={cn(
                                                        "inline-flex px-3 py-1 rounded-lg text-[10px] font-black border transition-all",
                                                        tech.process_jobs > 0
                                                            ? "bg-purple-500/10 border-purple-500/20 text-purple-400 shadow-[0_0_10px_rgba(168,85,247,0.2)]"
                                                            : "bg-transparent border-transparent text-slate-700"
                                                    )}>
                                                        {tech.process_jobs}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-5 text-center">
                                                    <div className={cn(
                                                        "inline-flex px-3 py-1 rounded-lg text-[10px] font-black border transition-all",
                                                        tech.pending_jobs > 0
                                                            ? "bg-amber-500/10 border-amber-500/20 text-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.2)]"
                                                            : "bg-transparent border-transparent text-slate-700"
                                                    )}>
                                                        {tech.pending_jobs}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-5 text-center">
                                                    <div className={cn(
                                                        "inline-flex px-3 py-1 rounded-lg text-[10px] font-black border transition-all",
                                                        tech.problem_jobs > 0
                                                            ? "bg-rose-500/10 border-rose-500/20 text-rose-400 shadow-[0_0_10px_rgba(244,63,94,0.2)]"
                                                            : "bg-transparent border-transparent text-slate-700"
                                                    )}>
                                                        {tech.problem_jobs}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-5 text-center">
                                                    <div className={cn(
                                                        "inline-flex px-3 py-1 rounded-lg text-[10px] font-black border transition-all",
                                                        tech.done_jobs > 0
                                                            ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.2)]"
                                                            : "bg-transparent border-transparent text-slate-700"
                                                    )}>
                                                        {tech.done_jobs}
                                                    </div>
                                                </td>
                                                <td className="px-8 py-5 text-right font-black text-white text-sm group-hover/row:text-fuchsia-400 transition-colors">
                                                    {tech.total_jobs}
                                                </td>
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="bg-black/20 border-t border-white/[0.05]">
                            <Pagination
                                currentPage={perfPage}
                                totalPages={Math.ceil(performances.length / perfRowsPerPage)}
                                onPageChange={setPerfPage}
                                rowsPerPage={perfRowsPerPage}
                                onRowsPerPageChange={setPerfRowsPerPage}
                                totalItems={performances.length}
                            />
                        </div>
                    </div>

                    {/* Activity Feed */}
                    <div className="glass-card rounded-3xl overflow-hidden">
                        <div className="p-6 border-b border-white/[0.05] flex items-center justify-between bg-white/[0.02]">
                            <h2 className="text-lg font-black text-white flex items-center gap-3 tracking-widest uppercase">
                                <History size={20} className="text-slate-500" />
                                Operation Logs
                            </h2>
                            <button className="text-[10px] font-black text-fuchsia-500 hover:text-fuchsia-400 tracking-widest uppercase transition-colors">Audit History</button>
                        </div>
                        <div className="divide-y divide-white/[0.03] overflow-y-auto max-h-[600px] custom-scrollbar">
                            {logs.length > 0 ? logs.map((log) => (
                                <div key={log.id} className="p-6 hover:bg-white/[0.03] transition-colors group">
                                    <div className="flex gap-6">
                                        <div className={cn(
                                            "mt-1 p-2.5 rounded-xl border transition-all group-hover:scale-110",
                                            log.category === 'JOB'
                                                ? "bg-fuchsia-500/10 border-fuchsia-500/20 text-fuchsia-400"
                                                : "bg-purple-500/10 border-purple-500/20 text-purple-400"
                                        )}>
                                            {log.category === 'JOB' ? <Activity size={18} /> : <UserCheck size={18} />}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex justify-between items-start mb-2">
                                                <h4 className="font-black text-slate-200 text-sm tracking-tight group-hover:text-white transition-colors uppercase italic">{log.action}</h4>
                                                <span className="text-[9px] text-slate-500 font-black tracking-widest" suppressHydrationWarning>
                                                    {new Date(log.created_at).toLocaleTimeString()} · {new Date(log.created_at).toLocaleDateString()}
                                                </span>
                                            </div>
                                            <p className="text-sm text-slate-400 mt-1 leading-relaxed group-hover:text-slate-300 transition-colors">{log.details}</p>
                                            {log.technician && (
                                                <div className="mt-4 flex items-center gap-2 px-3 py-1 bg-white/[0.03] border border-white/[0.05] rounded-lg w-fit group-hover:border-fuchsia-500/20 transition-all">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-fuchsia-500 shadow-[0_0_8px_rgba(217,70,239,0.6)]" />
                                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                                        Agent: <span className="text-slate-200">{log.technician.name}</span>
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )) : (
                                <div className="p-16 text-center">
                                    <Activity size={48} className="mx-auto text-slate-800 mb-4 animate-pulse" />
                                    <p className="text-slate-500 font-black tracking-widest uppercase text-xs">No active signals found</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Sidebar Column */}
                <div className="space-y-8">
                    {/* Summary Completed Widget */}
                    <div className="relative group">
                        <div className="absolute -inset-0.5 bg-gradient-to-br from-fuchsia-600 to-purple-600 rounded-[2rem] blur opacity-20 group-hover:opacity-40 transition-all duration-1000"></div>
                        <div className="relative glass-card p-8 rounded-[2rem] overflow-hidden">
                            <div className="absolute top-0 right-0 w-48 h-48 bg-fuchsia-600/10 rounded-full -mr-20 -mt-20 blur-3xl" />

                            <div className="flex justify-between items-start mb-6 relative z-10">
                                <div>
                                    <h3 className="font-black text-xl uppercase tracking-widest text-white italic">SUMMARY <span className="text-fuchsia-500">COMPLETE</span></h3>
                                    <p className="text-fuchsia-400/60 text-[10px] font-black mt-2 tracking-[0.2em] uppercase">
                                        {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' })}
                                    </p>
                                </div>
                                <div className="bg-fuchsia-500/10 px-3 py-1 rounded-lg text-[9px] font-black tracking-[0.2em] text-fuchsia-400 border border-fuchsia-500/20 uppercase italic">
                                    06:00 WIB
                                </div>
                            </div>

                            <div className="space-y-6 relative z-10">
                                <div>
                                    <div className="flex items-end gap-2 mb-1">
                                        <span className="text-5xl font-black text-white leading-none tracking-tighter shadow-sm">{stats?.daily_done_jobs || 0}</span>
                                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">UNITS</span>
                                    </div>
                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-relaxed">
                                        Operations finalized in current cycle
                                    </p>
                                </div>

                                <div className="space-y-3">
                                    <div className="h-4 bg-white/5 rounded-full overflow-hidden border border-white/5 p-1 relative group/bar">
                                        <div
                                            className="h-full bg-gradient-to-r from-fuchsia-500 to-purple-500 rounded-full shadow-[0_0_20px_rgba(217,70,239,0.6)] transition-all duration-1000 ease-out"
                                            style={{ width: `${Math.min(stats?.daily_done_jobs || 0, 100)}%` }}
                                        />
                                        <div className="absolute inset-x-1 inset-y-1 bg-gradient-to-r from-white/10 to-transparent rounded-full opacity-50" />
                                    </div>
                                    <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-[0.3em]">
                                        <span className="text-fuchsia-400">EFFICIENCY INDEX</span>
                                        <span className="text-white bg-fuchsia-500/20 px-2 py-0.5 rounded border border-fuchsia-500/30">{stats?.daily_done_jobs || 0}%</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="glass-card p-6 rounded-3xl flex items-center justify-between group hover:border-fuchsia-500/30 transition-all">
                        <div className="flex items-center gap-5">
                            <div className="w-12 h-12 bg-black/50 rounded-2xl flex items-center justify-center border border-white/5 group-hover:border-fuchsia-500/20 transition-all">
                                <Users size={22} className="text-slate-500 group-hover:text-fuchsia-400" />
                            </div>
                            <div>
                                <h4 className="font-black text-white text-sm uppercase tracking-widest italic leading-none mb-1.5">Personnel</h4>
                                <p className="text-[9px] text-slate-500 font-black tracking-widest uppercase">Validated in Matrix</p>
                            </div>
                        </div>
                        <div className="text-2xl font-black text-fuchsia-400 bg-fuchsia-500/5 px-4 py-2 rounded-xl border border-fuchsia-500/10 group-hover:bg-fuchsia-500/10 group-hover:border-fuchsia-500/30 transition-all shadow-[0_0_15px_rgba(217,70,239,0.1)]">
                            {stats?.total_technicians || 0}
                        </div>
                    </div>

                    <div className="glass-card p-6 rounded-3xl flex items-center justify-between group hover:border-emerald-500/30 transition-all">
                        <div className="flex items-center gap-5">
                            <div className="w-12 h-12 bg-black/50 rounded-2xl flex items-center justify-center border border-white/5 group-hover:border-emerald-500/20 transition-all">
                                <Activity size={22} className="text-slate-500 group-hover:text-emerald-400" />
                            </div>
                            <div>
                                <h4 className="font-black text-white text-sm uppercase tracking-widest italic leading-none mb-1.5">Live Ops</h4>
                                <div className="flex items-center gap-1.5">
                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-[pulse_1.5s_infinite] shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                                    <span className="text-[9px] text-emerald-500 font-black tracking-widest uppercase">Online Stream</span>
                                </div>
                            </div>
                        </div>
                        <div className="text-2xl font-black text-emerald-400 bg-emerald-500/5 px-4 py-2 rounded-xl border border-emerald-500/10 group-hover:bg-emerald-500/10 group-hover:border-emerald-500/30 transition-all shadow-[0_0_15px_rgba(16,185,129,0.1)]">
                            {stats?.active_technicians || 0}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
