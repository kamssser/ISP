import { MoreVertical, Share2, Star, BarChart3, Database } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Home() {
  const recentReports = [
    { title: "Q3 Marketing Performance", owner: "Me", date: "Oct 24, 2023", type: "Report" },
    { title: "Website Traffic Analysis", owner: "Marketing Team", date: "Oct 22, 2023", type: "Report" },
    { title: "User Retention Study", owner: "Product", date: "Oct 20, 2023", type: "Datasource" },
    { title: "Sales Overview 2023", owner: "Me", date: "Oct 18, 2023", type: "Report" },
  ];

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-6 duration-1000">
      {/* Welcome Section */}
      <section className="relative overflow-hidden p-8 rounded-[2.5rem] glass-card">
        <div className="absolute top-0 right-0 w-64 h-64 bg-fuchsia-600/10 rounded-full blur-[100px] -mr-32 -mt-32" />
        <div className="relative z-10">
          <h1 className="text-5xl font-black text-white mb-3 tracking-tighter uppercase italic">
            OPERATIONAL <span className="text-fuchsia-500">MATRIX</span>
          </h1>
          <p className="text-slate-500 font-bold tracking-[0.3em] uppercase text-xs ml-1">Visualize your ecosystem · Synchronize deployment · Optimize flow</p>
        </div>

        {/* Quick Actions / Templates */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mt-10">
          <div className="glass-card glass-card-hover p-6 rounded-3xl cursor-pointer flex flex-col justify-center items-center h-40 group relative overflow-hidden border-fuchsia-500/20">
            <div className="absolute inset-0 bg-fuchsia-600/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="w-14 h-14 rounded-2xl bg-fuchsia-500/10 border border-fuchsia-500/20 flex items-center justify-center text-fuchsia-500 mb-4 group-hover:scale-110 group-hover:bg-fuchsia-500/20 transition-all shadow-[0_0_20px_rgba(217,70,239,0.2)]">
              <span className="text-3xl font-light">+</span>
            </div>
            <span className="text-[10px] font-black text-white tracking-[0.2em] uppercase">Initialize Matrix</span>
          </div>

          {[
            { name: "Live Network Analysis", color: "fuchsia" },
            { name: "Global Fiber Mapping", color: "purple" },
            { name: "Revenue Intelligence", color: "emerald" }
          ].map((template, idx) => (
            <div key={idx} className="glass-card glass-card-hover p-6 rounded-3xl cursor-pointer flex flex-col h-40 relative overflow-hidden group">
              <div className={cn(
                "absolute -top-10 -right-10 w-32 h-32 rounded-full blur-[60px] opacity-10 group-hover:opacity-30 transition-all duration-700",
                template.color === 'fuchsia' ? "bg-fuchsia-600" :
                  template.color === 'purple' ? "bg-purple-600" : "bg-emerald-600"
              )} />
              <div className="mt-auto relative z-10">
                <p className="text-[10px] font-black tracking-widest text-slate-500 uppercase mb-2">Protocol Ready</p>
                <div className="font-black text-white text-sm tracking-tight group-hover:text-fuchsia-400 transition-colors uppercase italic leading-tight">{template.name}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Files */}
      <section className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <h2 className="text-lg font-black text-white tracking-widest uppercase italic flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-fuchsia-500 animate-pulse shadow-[0_0_8px_rgba(217,70,239,0.6)]" />
            Active Records
          </h2>
          <div className="flex gap-4">
            <select className="bg-white/5 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-400 px-4 py-2 outline-none focus:border-fuchsia-500/30 cursor-pointer transition-all">
              <option className="bg-black">Owned by matrix</option>
              <option className="bg-black">Shared in grid</option>
            </select>
          </div>
        </div>

        <div className="glass-card rounded-[2rem] overflow-hidden">
          <div className="grid grid-cols-12 gap-4 p-5 bg-white/[0.02] border-b border-white/[0.05] text-[9px] font-black text-slate-500 uppercase tracking-[0.3em]">
            <div className="col-span-6 px-4">Subject Identifier</div>
            <div className="col-span-2">Origin</div>
            <div className="col-span-2">Validation Hash</div>
            <div className="col-span-2 text-right px-4">Directives</div>
          </div>

          <div className="divide-y divide-white/[0.03]">
            {recentReports.map((report, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-4 p-5 items-center hover:bg-white/[0.02] transition-all group cursor-pointer">
                <div className="col-span-6 flex items-center gap-5 px-4">
                  <div className={cn(
                    "p-2.5 rounded-xl border transition-all duration-300 group-hover:scale-110",
                    report.type === 'Report'
                      ? "bg-fuchsia-500/10 border-fuchsia-500/20 text-fuchsia-400"
                      : "bg-purple-500/10 border-purple-500/20 text-purple-400"
                  )}>
                    {report.type === 'Report' ? <BarChart3 size={18} /> : <Database size={18} />}
                  </div>
                  <span className="font-black text-slate-200 text-sm tracking-tight group-hover:text-fuchsia-400 transition-colors uppercase italic">{report.title}</span>
                </div>
                <div className="col-span-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">{report.owner}</div>
                <div className="col-span-2 text-[10px] font-black text-slate-500 tracking-tighter">{report.date}</div>
                <div className="col-span-2 flex justify-end gap-2 pr-4 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                  <button className="p-2 hover:bg-white/5 rounded-xl text-slate-500 hover:text-white transition-all"><Share2 size={16} /></button>
                  <button className="p-2 hover:bg-white/5 rounded-xl text-slate-500 hover:text-white transition-all"><Star size={16} /></button>
                  <button className="p-2 hover:bg-white/5 rounded-xl text-slate-500 hover:text-white transition-all"><MoreVertical size={16} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}


