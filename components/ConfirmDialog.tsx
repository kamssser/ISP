"use client";

import { AlertTriangle, X } from "lucide-react";
import { useEffect, useState } from "react";

interface ConfirmDialogProps {
    isOpen: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    onConfirm: () => void;
    onCancel: () => void;
    type?: "danger" | "warning" | "info";
}

export default function ConfirmDialog({
    isOpen,
    title,
    message,
    confirmLabel = "Confirm",
    cancelLabel = "Cancel",
    onConfirm,
    onCancel,
    type = "danger"
}: ConfirmDialogProps) {
    const [isRendered, setIsRendered] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setIsRendered(true);
            document.body.style.overflow = "hidden";
        } else {
            const timer = setTimeout(() => setIsRendered(false), 300);
            document.body.style.overflow = "unset";
            return () => clearTimeout(timer);
        }
    }, [isOpen]);

    if (!isRendered) return null;

    const typeStyles = {
        danger: {
            icon: <AlertTriangle className="text-red-600" size={24} />,
            bg: "bg-red-100",
            button: "bg-red-600 hover:bg-red-700 text-white shadow-red-200",
        },
        warning: {
            icon: <AlertTriangle className="text-amber-600" size={24} />,
            bg: "bg-amber-100",
            button: "bg-amber-600 hover:bg-amber-700 text-white shadow-amber-200",
        },
        info: {
            icon: <AlertTriangle className="text-blue-600" size={24} />,
            bg: "bg-blue-100",
            button: "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-200",
        }
    };

    const style = typeStyles[type];

    return (
        <div className={`fixed inset-0 z-[100] flex items-center justify-center p-4 transition-all duration-300 ${isOpen ? "visible" : "invisible"}`}>
            {/* Backdrop */}
            <div
                className={`absolute inset-0 bg-slate-900/40 backdrop-blur-[2px] transition-opacity duration-300 ${isOpen ? "opacity-100" : "opacity-0"}`}
                onClick={onCancel}
            />

            {/* Modal */}
            <div className={`relative bg-white rounded-2xl shadow-2xl border border-slate-100 w-full max-w-md overflow-hidden transition-all duration-300 transform ${isOpen ? "scale-100 opacity-100 translate-y-0" : "scale-95 opacity-0 translate-y-4"}`}>
                <div className="p-6">
                    <div className="flex items-start gap-4">
                        <div className={`p-3 rounded-xl ${style.bg} shrink-0`}>
                            {style.icon}
                        </div>
                        <div className="flex-1 pt-1">
                            <h3 className="text-xl font-bold text-slate-800 leading-tight">
                                {title}
                            </h3>
                            <p className="mt-2 text-slate-600 leading-relaxed font-medium">
                                {message}
                            </p>
                        </div>
                        <button
                            onClick={onCancel}
                            className="text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-50 rounded-lg transition-colors"
                        >
                            <X size={20} />
                        </button>
                    </div>
                </div>

                <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
                    <button
                        onClick={onCancel}
                        className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-white hover:shadow-sm border border-transparent hover:border-slate-200 transition-all active:scale-95"
                    >
                        {cancelLabel}
                    </button>
                    <button
                        onClick={onConfirm}
                        className={`px-5 py-2.5 rounded-xl text-sm font-semibold shadow-lg transition-all active:scale-95 ${style.button}`}
                    >
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
