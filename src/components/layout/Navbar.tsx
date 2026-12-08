"use client";

import React from "react";
import Link from "next/link";
import { Shield, Radio, Menu } from "lucide-react";
import { RoleSwitcher } from "./RoleSwitcher";

interface NavbarProps {
  onToggleSidebar?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  return (
    <header className="sticky top-0 z-30 h-16 bg-surface-200/90 backdrop-blur-md border-b border-border px-4 lg:px-6 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-2 text-slate-400 hover:text-slate-200 hover:bg-surface-100 rounded-lg"
          aria-label="Toggle navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-600 via-blue-600 to-indigo-600 p-0.5 shadow-md flex items-center justify-center">
            <div className="w-full h-full bg-surface-300 rounded-[10px] flex items-center justify-center">
              <Shield className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition-transform" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-base tracking-tight text-white">Civic<span className="text-cyan-400">Shield</span></span>
              <span className="text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-800/40">
                AI Platform
              </span>
            </div>
            <p className="text-[10px] text-slate-400 hidden sm:block">Intelligent Civic Incident Management</p>
          </div>
        </Link>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden md:flex items-center gap-2 px-2.5 py-1 rounded-full bg-surface-300 border border-border text-[11px] text-slate-300">
          <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
          <span>Active Grid: <strong>Bengaluru Metro</strong></span>
          <span className="text-slate-500">|</span>
          <span className="text-amber-400 font-semibold">7 Clusters Live</span>
        </div>

        <RoleSwitcher />
      </div>
    </header>
  );
};
