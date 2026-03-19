"use client";

import { useState, useEffect } from "react";
import {
    LayoutDashboard,
    Clock,
    CheckCircle2,
    Hammer,
    CheckSquare,
    Activity,
    ArrowUpRight,
    TrendingUp,
    Users
} from "lucide-react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from 'recharts';
import Toast from "@/components/Toast";

interface Installation {
    id: number;
    custom_id?: string;
    full_name: string;
    status: string;
    created_at: string;
    package_plan: { name: string };
    technician?: { name: string };
}

export default function BillingDashboardPage() {
    const [installations, setInstallations] = useState<Installation[]>([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        pending: 0,
        verified: 0,
        process: 0,
        done: 0,
        total: 0
    });
    const [chartData, setChartData] = useState<any[]>([]);

    const API_URL = "http://localhost:8000";

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const res = await fetch(`${API_URL}/installations`);
            if (res.ok) {
                const data = await res.json();
                setInstallations(data);
                calculateStats(data);
                processChartData(data);
            }
        } catch (error) {
            console.error("Failed to fetch data", error);
        } finally {
            setLoading(false);
        }
    };

    const calculateStats = (data: Installation[]) => {
        const counts = {
            pending: 0,
            verified: 0,
            process: 0,
            done: 0,
            total: data.length
        };

        data.forEach(item => {
            if (item.status === "Pending") counts.pending++;
            else if (item.status === "Verified") counts.verified++;
            else if (item.status === "Process") counts.process++;
            else if (item.status === "Done") counts.done++;
        });

        setStats(counts);
    };

    const processChartData = (data: Installation[]) => {
        const last7Days = Array.from({ length: 7 }, (_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - i);
            return d.toISOString().split('T')[0];
        }).reverse();

        const processed = last7Days.map(date => {
            const dayData = data.filter(item => item.created_at.startsWith(date));
            return {
                name: new Date(date).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }),
                Pending: dayData.filter(i => i.status === 'Pending').length,
                Verified: dayData.filter(i => i.status === 'Verified').length,
                Process: dayData.filter(i => i.status === 'Process').length,
                Done: dayData.filter(i => i.status === 'Done').length,
            };
        });
        setChartData(processed);
    };

    const recentActivity = [...installations].sort((a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    ).slice(0, 5);

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight uppercase italic relative inline-block">
                        Billing <span className="text-emerald-500">Dashboard</span>
                        <div className="absolute -bottom-2 left-0 w-1/3 h-1 bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                    </h1>
                    <p className="text-slate-400 font-bold tracking-widest uppercase text-xs mt-2">Financial & Installation Overview</p>
                </div>
                <div className="px-4 py-2 bg-emerald-500/10 rounded-full border border-emerald-500/20 flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-emerald-400 text-xs font-bold uppercase tracking-widest">System Online</span>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Pending"
                    count={stats.pending}
                    icon={Clock}
                    color="text-yellow-400"
                    bg="bg-yellow-500/10"
                    border="border-yellow-500/20"
                    glow="shadow-[0_0_15px_rgba(234,179,8,0.1)]"
                />
                <StatCard
                    title="Verified"
                    count={stats.verified}
                    icon={CheckCircle2}
                    color="text-fuchsia-400"
                    bg="bg-fuchsia-500/10"
                    border="border-fuchsia-500/20"
                    glow="shadow-[0_0_15px_rgba(232,121,249,0.1)]"
                />
                <StatCard
                    title="Processing"
                    count={stats.process}
                    icon={Hammer}
                    color="text-orange-400"
                    bg="bg-orange-500/10"
                    border="border-orange-500/20"
                    glow="shadow-[0_0_15px_rgba(249,115,22,0.1)]"
                />
                <StatCard
                    title="Completed"
                    count={stats.done}
                    icon={CheckSquare}
                    color="text-emerald-400"
                    bg="bg-emerald-500/10"
                    border="border-emerald-500/20"
                    glow="shadow-[0_0_15px_rgba(16,185,129,0.1)]"
                />
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Left Column: Chart & Activity */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Chart Section */}
                    <div className="glass-card p-6 rounded-[2rem] border-white/5 relative overflow-hidden">
                        <div className="flex justify-between items-center mb-8 relative z-10">
                            <div>
                                <h3 className="font-black text-white uppercase italic tracking-wider flex items-center gap-2">
                                    <TrendingUp className="text-emerald-500" size={20} />
                                    Weekly Velocity
                                </h3>
                            </div>
                            <div className="flex gap-4 text-[10px] font-bold uppercase tracking-widest">
                                <span className="flex items-center gap-1.5 text-slate-400"><span className="w-2 h-2 rounded-full bg-yellow-500 shadow-[0_0_8px_rgba(234,179,8,0.5)]"></span> Pending</span>
                                <span className="flex items-center gap-1.5 text-slate-400"><span className="w-2 h-2 rounded-full bg-fuchsia-500 shadow-[0_0_8px_rgba(232,121,249,0.5)]"></span> Verified</span>
                                <span className="flex items-center gap-1.5 text-slate-400"><span className="w-2 h-2 rounded-full bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.5)]"></span> Process</span>
                                <span className="flex items-center gap-1.5 text-slate-400"><span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span> Done</span>
                            </div>
                        </div>
                        <div className="h-80 w-full relative z-10">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b', fontWeight: 'bold' }} dy={10} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b', fontWeight: 'bold' }} />
                                    <Tooltip
                                        cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                                        contentStyle={{ backgroundColor: '#000000', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 10px 30px -10px rgba(0,0,0,0.5)', color: '#fff' }}
                                        itemStyle={{ fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase' }}
                                        labelStyle={{ color: '#94a3b8', marginBottom: '8px', fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}
                                    />
                                    <Bar dataKey="Pending" stackId="a" fill="#EAB308" radius={[0, 0, 0, 0]} />
                                    <Bar dataKey="Verified" stackId="a" fill="#E879F9" radius={[0, 0, 0, 0]} />
                                    <Bar dataKey="Process" stackId="a" fill="#F97316" radius={[0, 0, 0, 0]} />
                                    <Bar dataKey="Done" stackId="a" fill="#10B981" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Recent Activity Log */}
                    <div className="glass-card rounded-[2rem] border-white/5 overflow-hidden">
                        <div className="px-8 py-6 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
                            <h2 className="font-black text-white uppercase italic tracking-wider flex items-center gap-3">
                                <Activity className="text-fuchsia-500" size={20} /> Live Feed
                            </h2>
                            <span className="text-[10px] font-bold text-slate-400 bg-white/5 px-3 py-1.5 rounded-full uppercase tracking-widest border border-white/5">Latest Updates</span>
                        </div>
                        <div className="divide-y divide-white/5">
                            {recentActivity.length > 0 ? (
                                recentActivity.map((item) => (
                                    <div key={item.id} className="p-6 hover:bg-white/[0.02] transition-colors flex items-start gap-5 group">
                                        <div className={`mt-1 p-3 rounded-2xl shrink-0 border transition-transform group-hover:scale-110 duration-300 shadow-[0_0_15px_rgba(0,0,0,0.2)] ${item.status === 'Done' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                            item.status === 'Process' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                                                item.status === 'Verified' ? 'bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/20' :
                                                    'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                                            }`}>
                                            {item.status === 'Done' ? <CheckSquare size={18} /> :
                                                item.status === 'Process' ? <Hammer size={18} /> :
                                                    item.status === 'Verified' ? <CheckCircle2 size={18} /> :
                                                        <Clock size={18} />}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex justify-between items-start mb-1">
                                                <p className="text-sm font-bold text-white flex items-center gap-2">
                                                    Request <span className="font-mono text-fuchsia-400 bg-fuchsia-500/10 px-1.5 rounded text-xs">#{item.custom_id || item.id}</span>
                                                </p>
                                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest opacity-60">
                                                    {new Date(item.created_at).toLocaleDateString()}
                                                </span>
                                            </div>
                                            <p className="text-sm text-slate-400 font-medium leading-relaxed">
                                                Customer <span className="text-slate-200">{item.full_name}</span> has current status
                                                <span className={`mx-2 inline-block px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest border ${item.status === 'Done' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                                    item.status === 'Process' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                                                        item.status === 'Verified' ? 'bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/20' :
                                                            'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                                                    }`}>
                                                    {item.status}
                                                </span>
                                            </p>
                                            {item.technician && (
                                                <p className="text-xs text-slate-500 mt-2 font-bold uppercase tracking-wider flex items-center gap-2">
                                                    <Users size={12} />
                                                    Handled by <span className="text-fuchsia-400">{item.technician.name}</span>
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="p-12 text-center text-slate-500 font-bold uppercase tracking-widest italic">No recent activity detected in the system.</div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column: Quick Stats */}
                <div className="space-y-6">
                    <div className="relative overflow-hidden rounded-[2rem] p-8 group">
                        <div className="absolute inset-0 bg-gradient-to-br from-fuchsia-600 to-purple-700 opacity-90 transition-opacity group-hover:opacity-100" />
                        <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-3xl -mr-10 -mt-10" />

                        <div className="relative z-10 text-white">
                            <h3 className="text-sm font-black uppercase tracking-widest mb-1 opacity-80">Completion Rate</h3>
                            <div className="flex items-end gap-3 mb-6">
                                <span className="text-5xl font-black tracking-tight">
                                    {stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0}%
                                </span>
                                <span className="text-fuchsia-200 font-bold text-xs mb-2 uppercase tracking-wide">of total requests</span>
                            </div>

                            <div className="w-full bg-black/20 rounded-full h-3 backdrop-blur-sm border border-white/10 overflow-hidden">
                                <div
                                    className="bg-white h-full rounded-full shadow-[0_0_15px_rgba(255,255,255,0.5)] transition-all duration-1000 ease-out"
                                    style={{ width: `${stats.total > 0 ? (stats.done / stats.total) * 100 : 0}%` }}
                                ></div>
                            </div>
                        </div>
                    </div>

                    <div className="glass-card p-8 rounded-[2rem] border-white/5">
                        <h3 className="font-black text-white uppercase italic tracking-wider mb-6 flex items-center gap-2">
                            <ArrowUpRight size={18} className="text-slate-400" />
                            Quick Stats
                        </h3>
                        <div className="space-y-6">
                            <div className="flex justify-between items-center group">
                                <span className="text-slate-400 text-xs font-bold uppercase tracking-widest group-hover:text-slate-300 transition-colors">Total Requests</span>
                                <span className="font-mono font-bold text-white text-lg bg-white/5 px-2 py-0.5 rounded border border-white/5">{stats.total}</span>
                            </div>
                            <div className="w-full h-px bg-white/5" />
                            <div className="flex justify-between items-center group">
                                <span className="text-slate-400 text-xs font-bold uppercase tracking-widest group-hover:text-slate-300 transition-colors">Active Operations</span>
                                <span className="font-mono font-bold text-white text-lg bg-white/5 px-2 py-0.5 rounded border border-white/5">{stats.process + stats.verified}</span>
                            </div>
                            <div className="w-full h-px bg-white/5" />
                            <div className="flex justify-between items-center group">
                                <span className="text-slate-400 text-xs font-bold uppercase tracking-widest group-hover:text-slate-300 transition-colors">Avg. Turnaround</span>
                                <span className="font-mono font-bold text-emerald-400 text-lg">~24h</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatCard({ title, count, icon: Icon, color, bg, border, glow }: any) {
    return (
        <div className={`glass-card p-6 rounded-[2rem] border-white/5 flex items-center gap-5 hover:bg-white/[0.04] transition-all duration-300 group`}>
            <div className={`p-4 rounded-2xl ${bg} ${color} ${border} border ${glow} group-hover:scale-110 transition-transform duration-500`}>
                <Icon size={28} />
            </div>
            <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">{title}</p>
                <h3 className="text-3xl font-black text-white tracking-tight">{count}</h3>
            </div>
        </div>
    );
}
