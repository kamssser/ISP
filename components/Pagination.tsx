"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface PaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    rowsPerPage: number;
    onRowsPerPageChange: (rows: number) => void;
    totalItems: number;
}

export default function Pagination({
    currentPage,
    totalPages,
    onPageChange,
    rowsPerPage,
    onRowsPerPageChange,
    totalItems,
}: PaginationProps) {
    if (totalItems === 0) return null;

    const startItem = (currentPage - 1) * rowsPerPage + 1;
    const endItem = Math.min(currentPage * rowsPerPage, totalItems);

    const getPageNumbers = () => {
        const pages = [];
        const maxVisible = 5;

        if (totalPages <= maxVisible) {
            for (let i = 1; i <= totalPages; i++) pages.push(i);
        } else {
            if (currentPage <= 3) {
                for (let i = 1; i <= 4; i++) pages.push(i);
                pages.push("...");
                pages.push(totalPages);
            } else if (currentPage >= totalPages - 2) {
                pages.push(1);
                pages.push("...");
                for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
            } else {
                pages.push(1);
                pages.push("...");
                pages.push(currentPage - 1);
                pages.push(currentPage);
                pages.push(currentPage + 1);
                pages.push("...");
                pages.push(totalPages);
            }
        }
        return pages;
    };

    return (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-8 py-5 bg-transparent border-t border-white/[0.05]">
            <div className="flex items-center gap-6 text-[10px] font-black tracking-widest uppercase">
                <div className="flex items-center gap-3">
                    <span className="text-slate-500">DISPLAY</span>
                    <select
                        value={rowsPerPage}
                        onChange={(e) => onRowsPerPageChange(Number(e.target.value))}
                        className="bg-white/5 border border-white/10 rounded-lg px-2 py-1 outline-none focus:ring-2 focus:ring-blue-500/20 transition-all text-blue-400 font-black cursor-pointer"
                    >
                        {[5, 10, 20, 50, 100].map((val) => (
                            <option key={val} value={val} className="bg-slate-900 text-white">{val}</option>
                        ))}
                    </select>
                </div>
                <div className="hidden sm:block w-px h-4 bg-white/10"></div>
                <span className="text-slate-500">
                    Showing <span className="text-blue-400">{startItem}</span> - <span className="text-blue-400">{endItem}</span> <span className="text-slate-600 italic">Matrix</span> <span className="text-white">{totalItems}</span>
                </span>
            </div>

            <div className="flex items-center gap-2">
                <button
                    onClick={() => onPageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="p-2 rounded-xl bg-white/5 border border-white/5 text-slate-400 hover:text-white hover:bg-white/10 disabled:opacity-20 disabled:cursor-not-allowed transition-all"
                >
                    <ChevronLeft size={16} />
                </button>

                <div className="flex items-center gap-1.5">
                    {getPageNumbers().map((page, index) => (
                        <button
                            key={index}
                            onClick={() => typeof page === "number" && onPageChange(page)}
                            disabled={typeof page !== "number"}
                            className={cn(
                                "min-w-[32px] h-8 flex items-center justify-center rounded-xl text-[10px] font-black transition-all border",
                                currentPage === page
                                    ? "bg-blue-600 border-blue-500 text-white shadow-[0_0_15px_rgba(59,130,246,0.3)]"
                                    : typeof page === "number"
                                        ? "bg-white/5 border-white/5 text-slate-500 hover:text-slate-200 hover:bg-white/10"
                                        : "text-slate-700 bg-transparent border-transparent cursor-default"
                            )}
                        >
                            {page}
                        </button>
                    ))}
                </div>

                <button
                    onClick={() => onPageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-xl bg-white/5 border border-white/5 text-slate-400 hover:text-white hover:bg-white/10 disabled:opacity-20 disabled:cursor-not-allowed transition-all"
                >
                    <ChevronRight size={16} />
                </button>
            </div>
        </div>
    );
}
