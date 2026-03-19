"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
    LayoutDashboard,
    Server,
    Settings,
    Menu,
    X,
    Database,
    BarChart3,
    ChevronDown,
    ChevronRight,
    Wifi,
    Activity,
    Ticket,
    Users,
    MapPin,
    CreditCard,
    Hammer
} from "lucide-react";
import { useState } from "react";

interface SidebarItem {
    icon: any;
    label: string;
    href?: string;
    items?: { label: string; href: string }[];
}

const sidebarItems: SidebarItem[] = [
    {
        icon: LayoutDashboard,
        label: "Dashboard",
        href: "/"
    },
    {
        icon: Database,
        label: "Master",
        items: [
            { label: "OLT", href: "/master/olt" },
            { label: "Mikrotik", href: "/master/mikrotik" },
        ]
    },
    {
        icon: Users,
        label: "Customer Data",
        items: [
            { label: "Online Data List", href: "/customer/online" },
            { label: "Isolir Data List", href: "/customer/isolir" },
            { label: "Unpaid Data List", href: "/customer/unpaid" },
            { label: "Stop Paid Data List", href: "/customer/stop-paid" },
        ]
    },
    {
        icon: CreditCard,
        label: "Billing Data",
        items: [
            { label: "Dashboard", href: "/billing/dashboard" },
            { label: "Add Data", href: "/billing/add" },
            { label: "Verif Data", href: "/billing/verif" },
            { label: "Data Approv", href: "/billing/approve" },
            { label: "Swap Teknisi", href: "/billing/swap" },
            { label: "Data Manage", href: "/billing/manage" },
        ]
    },
    {
        icon: Hammer,
        label: "Teknisi",
        items: [
            { label: "Dashboard", href: "/teknisi/dashboard" },
            { label: "List Teknisi", href: "/teknisi/users" },
            { label: "Data List", href: "/teknisi/jobs" },
            { label: "Master Data", href: "/teknisi/master" },
            { label: "Status", href: "/teknisi/status" },
            { label: "Reward Streak", href: "/teknisi/reward" },
        ]
    },
    {
        icon: Ticket,
        label: "Ticket Report",
        items: [
            { label: "Create Ticket", href: "/ticket/create" },
            { label: "Ticket List", href: "/ticket/list" },
            { label: "Report Ticket", href: "/ticket/report" },
        ]
    },
    {
        icon: Wifi,
        label: "ONU",
        items: [
            { label: "Provisioning ONU", href: "/onu/provisioning" },
        ]
    },
    {
        icon: Settings,
        label: "Setup Sales",
        items: [
            { label: "Package Plan", href: "/setup-sales/packages" },
            { label: "Marketing/Sales", href: "/setup-sales/marketing" },
        ]
    },
    {
        icon: Settings,
        label: "OLT Setup",
        items: [
            { label: "OLT Setting Provis", href: "/olt-setup/traffic-tcont" },
            { label: "Syntax Provis Custom", href: "/olt-setup/syntax-custom" },
        ]
    },
    {
        icon: MapPin,
        label: "ODP",
        items: [
            { label: "Add ODP ODC", href: "/odp/add" },
            { label: "Map ODP", href: "/odp/map" },
            { label: "Logs ODP", href: "/odp/logs" },
        ]
    },
    {
        icon: Activity,
        label: "Monitoring",
        items: [
            { label: "Monitoring OLT", href: "/monitoring/olt" },
            { label: "ONU List", href: "/monitoring/onu-list" },
            { label: "Search ONU", href: "/monitoring/search-onu" },
            { label: "ONU Sessions", href: "/monitoring/onu-sessions" },
        ]
    },
];

import { useUI } from "@/context/UIContext";

export function Sidebar() {
    const pathname = usePathname();
    const { isSidebarOpen, setIsSidebarOpen } = useUI();
    const [expandedItems, setExpandedItems] = useState<string[]>([]);

    const toggleExpand = (label: string) => {
        setExpandedItems(prev =>
            prev.includes(label)
                ? prev.filter(item => item !== label)
                : [...prev, label]
        );
    };

    const isItemActive = (item: SidebarItem) => {
        if (item.href === pathname) return true;
        if (item.items) {
            return item.items.some(subItem => subItem.href === pathname);
        }
        return false;
    };

    return (
        <>
            {/* Overlay */}
            {isSidebarOpen && (
                <div
                    className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-all duration-300 animate-in fade-in"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={cn(
                    "fixed top-0 left-0 z-40 h-screen w-64 transition-transform glass-sidebar flex flex-col overflow-y-auto",
                    isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
                )}
            >
                <div className="h-16 flex items-center px-6 border-b border-white/[0.05] shrink-0 sticky top-0 bg-transparent backdrop-blur-3xl z-10">
                    <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center mr-3 shadow-[0_0_15px_rgba(168,85,247,0.4)]">
                        <BarChart3 className="text-white" size={20} />
                    </div>
                    <span className="text-xl font-black text-white tracking-widest uppercase">Studio</span>
                </div>

                <div className="p-4 space-y-1">
                    {sidebarItems.map((item) => {
                        const isActive = isItemActive(item);
                        const isExpanded = expandedItems.includes(item.label);

                        return (
                            <div key={item.label}>
                                {item.items ? (
                                    // Item with Submenu
                                    <div>
                                        <button
                                            onClick={() => toggleExpand(item.label)}
                                            className={cn(
                                                "w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all group",
                                                isActive
                                                    ? "text-fuchsia-400 bg-fuchsia-500/10 shadow-[0_0_15px_rgba(192,38,211,0.1)]"
                                                    : "text-slate-400 hover:text-slate-200 hover:bg-white/[0.03]"
                                            )}
                                        >
                                            <div className="flex items-center gap-3">
                                                <item.icon size={18} className={cn(isActive ? "text-fuchsia-400" : "text-slate-500 group-hover:text-slate-300")} />
                                                {item.label}
                                            </div>
                                            {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                        </button>

                                        {/* Submenu */}
                                        {isExpanded && (
                                            <div className="ml-6 mt-1 space-y-1 border-l border-white/5 pl-4">
                                                {item.items.map((subItem) => {
                                                    const isSubActive = pathname === subItem.href;
                                                    return (
                                                        <Link
                                                            key={subItem.href}
                                                            href={subItem.href}
                                                            className={cn(
                                                                "block px-3 py-2 rounded-lg text-xs transition-all",
                                                                isSubActive
                                                                    ? "text-fuchsia-400 font-bold bg-fuchsia-500/10"
                                                                    : "text-slate-500 hover:text-slate-300 hover:bg-white/[0.03]"
                                                            )}
                                                        >
                                                            {subItem.label}
                                                        </Link>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    // Single Item
                                    <Link
                                        href={item.href!}
                                        className={cn(
                                            "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
                                            isActive
                                                ? "text-fuchsia-400 bg-fuchsia-500/10 shadow-[0_0_15px_rgba(192,38,211,0.1)] border border-fuchsia-500/20"
                                                : "text-slate-500 hover:text-slate-200 hover:bg-white/[0.03]"
                                        )}
                                    >
                                        <item.icon size={18} />
                                        {item.label}
                                    </Link>
                                )}
                            </div>
                        );
                    })}
                </div>

                <div className="mt-auto p-4 border-t border-white/[0.05] shrink-0">
                    <Link
                        href="/settings"
                        className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-500 hover:text-slate-200 hover:bg-white/[0.03] transition-all"
                    >
                        <Settings size={18} />
                        <span>Settings</span>
                    </Link>
                </div>
            </aside>
        </>
    );
}
