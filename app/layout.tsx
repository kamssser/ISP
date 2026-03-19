import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Studio Dashboard",
  description: "A Google Data Studio-like dashboard",
};

import { UIProvider } from "@/context/UIContext";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <UIProvider>
        <body className={cn(inter.className, "bg-[#020617] text-slate-200 antialiased overflow-hidden")}>
          {/* Static CSS Background */}
          <div className="fixed inset-0 z-[-1] pointer-events-none">
            {/* Grid Pattern */}
            <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:50px_50px]" />
            {/* Radial Gradient Glows */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-purple-500/10 blur-[100px]" />
            <div className="absolute top-[20%] right-[-5%] w-[30%] h-[30%] rounded-full bg-fuchsia-500/10 blur-[100px]" />
            <div className="absolute bottom-[-10%] left-[20%] w-[30%] h-[30%] rounded-full bg-cyan-500/5 blur-[100px]" />
          </div>

          <div className="flex h-screen relative z-10">
            {/* Sidebar */}
            <Sidebar />

            {/* Main Content Wrapper */}
            <div className="flex-1 flex flex-col transition-all duration-300 lg:ml-64 relative z-10">
              {/* Header */}
              <Header />

              {/* Page Content */}
              <main className="flex-1 p-6 overflow-y-auto">
                {children}
              </main>
            </div>
          </div>
        </body>
      </UIProvider>
    </html>
  );
}
