"use client";

import { useEffect, useState } from "react";
import { CheckCircle, AlertCircle, X } from "lucide-react";

interface ToastProps {
    message: string;
    type: "success" | "error";
    onClose: () => void;
}

export default function Toast({ message, type, onClose }: ToastProps) {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        setIsVisible(true);
        const timer = setTimeout(() => {
            setIsVisible(false);
            setTimeout(onClose, 300); // Wait for fade-out animation
        }, 3000);

        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center pointer-events-none p-4">
            <div className={`flex flex-col items-center justify-center gap-4 px-10 py-8 rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.15)] border transition-all duration-500 pointer-events-auto backdrop-blur-xl max-w-sm w-full text-center ${type === "success"
                    ? "bg-white/90 border-green-100 text-green-900"
                    : "bg-white/90 border-red-100 text-red-900"
                } ${isVisible ? "scale-100 opacity-100 translate-y-0" : "scale-90 opacity-0 translate-y-8"}`}>

                <div className={`p-5 rounded-3xl shadow-inner ${type === "success"
                        ? "bg-green-50 text-green-500"
                        : "bg-red-50 text-red-500"
                    }`}>
                    {type === "success" ? <CheckCircle size={48} strokeWidth={2.5} /> : <AlertCircle size={48} strokeWidth={2.5} />}
                </div>

                <div className="space-y-1">
                    <h4 className="text-xl font-extrabold tracking-tight italic">
                        {type === "success" ? "Success!" : "Attention"}
                    </h4>
                    <p className="font-medium text-slate-600 px-2">
                        {message}
                    </p>
                </div>

                <button
                    onClick={() => {
                        setIsVisible(false);
                        setTimeout(onClose, 300);
                    }}
                    className="absolute top-6 right-6 p-2 hover:bg-slate-100 rounded-2xl transition-all active:scale-90"
                >
                    <X size={20} className="text-slate-400" />
                </button>
            </div>
        </div>
    );
}

