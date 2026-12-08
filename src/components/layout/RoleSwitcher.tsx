"use client";

import React, { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { UserRole } from "@/lib/types";
import { User, Shield, AlertTriangle, ChevronDown } from "lucide-react";

export const RoleSwitcher: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  // Detect current role based on active route
  const getCurrentRole = (): UserRole => {
    if (pathname.startsWith("/admin")) return "municipal_admin";
    if (pathname.startsWith("/emergency")) return "emergency";
    return "citizen";
  };

  const [currentRole, setCurrentRole] = useState<UserRole>("municipal_admin");

  useEffect(() => {
    setCurrentRole(getCurrentRole());
  }, [pathname]);

  const roles: {
    id: UserRole;
    label: string;
    description: string;
    icon: React.ReactNode;
    defaultRoute: string;
    badgeColor: string;
  }[] = [
    {
      id: "citizen",
      label: "Citizen Portal",
      description: "Report incidents & use Maps Companion",
      icon: <User className="w-4 h-4 text-emerald-400" />,
      defaultRoute: "/citizen/report",
      badgeColor: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    },
    {
      id: "municipal_admin",
      label: "Municipal Administrator",
      description: "Command centre, clusters & graph",
      icon: <Shield className="w-4 h-4 text-cyan-400" />,
      defaultRoute: "/admin/command-centre",
      badgeColor: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
    },
    {
      id: "emergency",
      label: "Emergency Responder",
      description: "Priority triage & dispatch radar",
      icon: <AlertTriangle className="w-4 h-4 text-red-400" />,
      defaultRoute: "/emergency/triage",
      badgeColor: "bg-red-500/20 text-red-400 border-red-500/30",
    },
  ];

  const activeRoleConfig = roles.find((r) => r.id === currentRole) || roles[1];

  const handleRoleSelect = (role: (typeof roles)[0]) => {
    setCurrentRole(role.id);
    setIsOpen(false);
    router.push(role.defaultRoute);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 bg-surface-200 hover:bg-surface-50 border border-border rounded-lg text-xs font-medium text-slate-200 transition-colors shadow-sm"
        title="Demo Role Switcher — Quick navigation between views"
      >
        <span className="flex items-center gap-1.5">
          {activeRoleConfig.icon}
          <span className="hidden sm:inline font-semibold">{activeRoleConfig.label}</span>
          <span className="sm:hidden font-semibold">{activeRoleConfig.id}</span>
        </span>
        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 mt-2 w-72 bg-surface-100 border border-slate-700 rounded-xl shadow-2xl z-50 p-2 space-y-1">
            <div className="px-3 py-2 border-b border-border/80">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Demonstration Role Switcher
              </p>
              <p className="text-[10px] text-slate-500 mt-0.5">
                Switches interface views for evaluation. (Not production auth).
              </p>
            </div>
            {roles.map((role) => (
              <button
                key={role.id}
                onClick={() => handleRoleSelect(role)}
                className={`w-full flex items-start gap-3 p-2.5 rounded-lg text-left transition-colors ${
                  currentRole === role.id ? "bg-surface-50 border border-border" : "hover:bg-surface-200"
                }`}
              >
                <div className="mt-0.5 p-1.5 rounded-md bg-surface-300 border border-border">
                  {role.icon}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-100">{role.label}</span>
                    {currentRole === role.id && (
                      <span className="text-[9px] px-1.5 py-0.2 bg-civic-blue/20 text-civic-cyan rounded border border-civic-cyan/30">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">{role.description}</p>
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
