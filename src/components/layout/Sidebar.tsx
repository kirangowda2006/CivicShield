"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Boxes,
  Network,
  ListTodo,
  FilePlus2,
  Clock,
  Compass,
  AlertOctagon,
  X,
  ExternalLink,
} from "lucide-react";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const pathname = usePathname();

  const navSections = [
    {
      title: "Municipal Command",
      items: [
        {
          href: "/admin/command-centre",
          label: "Command Centre Overview",
          icon: <LayoutDashboard className="w-4 h-4" />,
          badge: "Live",
          badgeColor: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
        },
        {
          href: "/admin/clusters",
          label: "Duplicate Incident Clusters",
          icon: <Boxes className="w-4 h-4" />,
          badge: "CS-1042",
          badgeColor: "bg-orange-500/20 text-orange-400 border-orange-500/30",
        },
        {
          href: "/admin/graph",
          label: "Incident Relationship Graph",
          icon: <Network className="w-4 h-4" />,
          badge: "AI",
          badgeColor: "bg-purple-500/20 text-purple-400 border-purple-500/30",
        },
        {
          href: "/admin/incidents",
          label: "Incident Management",
          icon: <ListTodo className="w-4 h-4" />,
        },
      ],
    },
    {
      title: "Citizen Portal",
      items: [
        {
          href: "/citizen/report",
          label: "Report Incident",
          icon: <FilePlus2 className="w-4 h-4" />,
        },
        {
          href: "/citizen/track",
          label: "Track Reports",
          icon: <Clock className="w-4 h-4" />,
        },
        {
          href: "/citizen/companion",
          label: "Maps Companion HUD",
          icon: <Compass className="w-4 h-4" />,
          badge: "300m Alert",
          badgeColor: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
        },
      ],
    },
    {
      title: "Emergency Response",
      items: [
        {
          href: "/emergency/triage",
          label: "Live Emergency Triage",
          icon: <AlertOctagon className="w-4 h-4" />,
          badge: "3 Critical",
          badgeColor: "bg-red-500/20 text-red-400 border-red-500/30",
        },
      ],
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed lg:sticky top-0 lg:top-16 z-50 lg:z-20 h-full lg:h-[calc(100vh-4rem)] w-64 bg-surface-200 border-r border-border p-4 flex flex-col justify-between transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="overflow-y-auto space-y-6">
          <div className="flex items-center justify-between lg:hidden pb-3 border-b border-border">
            <span className="font-bold text-sm text-white">CivicShield Navigation</span>
            <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>

          {navSections.map((sec, idx) => (
            <div key={idx} className="space-y-1.5">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-3">
                {sec.title}
              </h3>
              <nav className="space-y-1">
                {sec.items.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                        isActive
                          ? "bg-cyan-600/15 text-cyan-400 border border-cyan-500/30 shadow-sm"
                          : "text-slate-300 hover:bg-surface-100 hover:text-white"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className={isActive ? "text-cyan-400" : "text-slate-400"}>
                          {item.icon}
                        </span>
                        <span>{item.label}</span>
                      </div>
                      {item.badge && (
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded border font-semibold ${item.badgeColor}`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>

        {/* Footer info box */}
        <div className="pt-4 border-t border-border/80">
          <div className="p-2.5 rounded-lg bg-surface-300/80 border border-border text-[11px] text-slate-400 space-y-1">
            <div className="flex items-center justify-between text-slate-300 font-semibold">
              <span>CivicShield v1.0</span>
              <span className="text-[9px] px-1.5 py-0.2 bg-emerald-950 text-emerald-400 rounded border border-emerald-500/30">
                Phase 1 Active
              </span>
            </div>
            <p className="text-[10px] text-slate-400">Zero-cost local runtime with SQLite.</p>
          </div>
        </div>
      </aside>
    </>
  );
};
