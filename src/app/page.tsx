import React from "react";
import Link from "next/link";
import { Shield, User, AlertOctagon, LayoutDashboard, Boxes, Network, Compass, ArrowRight, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export default function HomePage() {
  return (
    <div className="space-y-8 py-4">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-surface-100 via-surface-200 to-surface-100 border border-border p-6 lg:p-8">
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-xs font-semibold text-cyan-400">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            Phase 1 Foundation Operational — Zero-Cost Architecture
          </div>
          <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
            Civic<span className="text-cyan-400">Shield</span> Incident Management Platform
          </h1>
          <p className="text-slate-300 text-sm lg:text-base leading-relaxed">
            AI-powered civic incident reporting, duplicate detection, cascading hazard graph modeling,
            and proximity safety companion designed for Indian cities.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/admin/command-centre"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-medium text-xs shadow-lg transition-colors"
            >
              <LayoutDashboard className="w-4 h-4" />
              Open Command Centre
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/citizen/report"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-surface-50 hover:bg-surface-300 border border-border text-slate-200 font-medium text-xs transition-colors"
            >
              <User className="w-4 h-4 text-emerald-400" />
              Citizen Reporting Portal
            </Link>
            <Link
              href="/emergency/triage"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-red-950/60 hover:bg-red-900/60 border border-red-500/40 text-red-300 font-medium text-xs transition-colors"
            >
              <AlertOctagon className="w-4 h-4 text-red-400" />
              Emergency Triage
            </Link>
          </div>
        </div>
      </div>

      {/* Role Navigation Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Citizen Card */}
        <Card className="flex flex-col justify-between hover:border-emerald-500/40 transition-all group">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-950/60 border border-emerald-500/30 flex items-center justify-center">
              <User className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-white">Citizen Experience</h3>
              <Badge variant="success">Active</Badge>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Report civic hazards with automatic GPS, photos, and live complaint tracking, plus ambient
              300m safety alerts while traveling.
            </p>
          </div>
          <div className="pt-4 mt-4 border-t border-border/80 flex flex-col gap-2">
            <Link
              href="/citizen/report"
              className="text-xs text-emerald-400 hover:text-emerald-300 font-medium flex items-center justify-between group-hover:translate-x-1 transition-transform"
            >
              <span>Submit Incident Report</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/citizen/companion"
              className="text-xs text-slate-300 hover:text-white font-medium flex items-center justify-between"
            >
              <span>Open Maps Companion HUD</span>
              <Compass className="w-3.5 h-3.5 text-cyan-400" />
            </Link>
          </div>
        </Card>

        {/* Municipal Admin Card */}
        <Card className="flex flex-col justify-between hover:border-cyan-500/40 transition-all group">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-950/60 border border-cyan-500/30 flex items-center justify-center">
              <Shield className="w-5 h-5 text-cyan-400" />
            </div>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-white">Municipal Command Centre</h3>
              <Badge variant="info">4 Screens</Badge>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              City-wide operational dashboard for administrators. Inspect duplicate clusters,
              visualize incident causality graphs, and dispatch civic departments.
            </p>
          </div>
          <div className="pt-4 mt-4 border-t border-border/80 flex flex-col gap-2">
            <Link
              href="/admin/command-centre"
              className="text-xs text-cyan-400 hover:text-cyan-300 font-medium flex items-center justify-between group-hover:translate-x-1 transition-transform"
            >
              <span>Command Centre Overview</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/admin/clusters"
              className="text-xs text-slate-300 hover:text-white font-medium flex items-center justify-between"
            >
              <span>Duplicate Clusters (CS-1042)</span>
              <Boxes className="w-3.5 h-3.5 text-orange-400" />
            </Link>
            <Link
              href="/admin/graph"
              className="text-xs text-slate-300 hover:text-white font-medium flex items-center justify-between"
            >
              <span>Incident Relationship Graph</span>
              <Network className="w-3.5 h-3.5 text-purple-400" />
            </Link>
          </div>
        </Card>

        {/* Emergency Card */}
        <Card className="flex flex-col justify-between hover:border-red-500/40 transition-all group">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-red-950/60 border border-red-500/30 flex items-center justify-center">
              <AlertOctagon className="w-5 h-5 text-red-400" />
            </div>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-white">Emergency Response</h3>
              <Badge variant="danger">High Priority</Badge>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Dedicated triage view for emergency teams (Ambulance 108, Fire, Traffic Emergency).
              Filtered strictly to CRITICAL and HIGH severity incidents.
            </p>
          </div>
          <div className="pt-4 mt-4 border-t border-border/80 flex flex-col gap-2">
            <Link
              href="/emergency/triage"
              className="text-xs text-red-400 hover:text-red-300 font-medium flex items-center justify-between group-hover:translate-x-1 transition-transform"
            >
              <span>Open Emergency Triage Queue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </Card>
      </div>

      {/* Architecture Highlights */}
      <div className="p-4 rounded-xl bg-surface-200 border border-border flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-semibold text-slate-200">Demonstration Role Switcher:</span>
          <span className="text-xs text-slate-400">Use the switcher on the top navigation bar to evaluate each role instantly.</span>
        </div>
        <div className="text-[11px] text-slate-500">
          Database: <span className="text-slate-300 font-mono">SQLite (Zero-cost local runtime)</span>
        </div>
      </div>
    </div>
  );
}
