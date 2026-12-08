"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  Boxes,
  CheckCircle,
  Clock,
  Compass,
  Filter,
  Layers,
  MapPin,
  TrendingUp,
  Users,
  ArrowUpRight,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { SeverityIndicator } from "@/components/ui/SeverityIndicator";
import { MOCK_INCIDENT_CLUSTERS } from "@/lib/mockData";

export default function CommandCentrePage() {
  const [selectedSeverity, setSelectedSeverity] = useState<string>("ALL");

  const filteredClusters = selectedSeverity === "ALL"
    ? MOCK_INCIDENT_CLUSTERS
    : MOCK_INCIDENT_CLUSTERS.filter((c) => c.severity === selectedSeverity);

  const totalCitizens = MOCK_INCIDENT_CLUSTERS.reduce((acc, c) => acc + c.citizenCount, 0);
  const criticalCount = MOCK_INCIDENT_CLUSTERS.filter((c) => c.severity === "CRITICAL").length;
  const highCount = MOCK_INCIDENT_CLUSTERS.filter((c) => c.severity === "HIGH").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <h1 className="text-xl lg:text-2xl font-bold tracking-tight text-white">
              Command Centre Overview
            </h1>
            <Badge variant="info">Live Feed</Badge>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time civic operations telemetry, duplicate cluster aggregation, and emergency alerts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/clusters"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-50 hover:bg-surface-300 border border-border text-xs font-medium text-slate-200 transition-colors"
          >
            <Boxes className="w-3.5 h-3.5 text-orange-400" />
            Duplicate Clusters
          </Link>
          <Link
            href="/admin/graph"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-50 hover:bg-surface-300 border border-border text-xs font-medium text-slate-200 transition-colors"
          >
            <Layers className="w-3.5 h-3.5 text-purple-400" />
            Causality Graph
          </Link>
        </div>
      </div>

      {/* Top Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase">Total Reported</span>
            <Users className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-extrabold text-white">{totalCitizens}</div>
          <p className="text-[11px] text-slate-400">
            Citizen reports aggregated into <strong className="text-cyan-400">{MOCK_INCIDENT_CLUSTERS.length} clusters</strong>
          </p>
        </Card>

        <Card className="p-4 space-y-1 glow-critical">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase text-red-400">Critical Emergencies</span>
            <AlertTriangle className="w-4 h-4 text-red-400 animate-bounce" />
          </div>
          <div className="text-2xl font-extrabold text-red-400">{criticalCount}</div>
          <p className="text-[11px] text-slate-400">Immediate response dispatch active</p>
        </Card>

        <Card className="p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase text-orange-400">High Hazards</span>
            <Activity className="w-4 h-4 text-orange-400" />
          </div>
          <div className="text-2xl font-extrabold text-orange-400">{highCount}</div>
          <p className="text-[11px] text-slate-400">Severe traffic / pedestrian risk</p>
        </Card>

        <Card className="p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase">Mean SLA Turnaround</span>
            <Clock className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-400">38 min</div>
          <p className="text-[11px] text-slate-400">92.4% compliance rate</p>
        </Card>
      </div>

      {/* Emergency Alert Banner */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-red-950/60 via-red-900/30 to-surface-200 border border-red-500/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-red-900/80 text-red-300 mt-0.5">
            <AlertTriangle className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-red-400">
                Critical Emergency Escalation Active
              </span>
              <Badge variant="danger">Auto-Escalated</Badge>
            </div>
            <p className="text-xs text-slate-200 font-medium mt-0.5">
              Outer Ring Road (Bellandur) has 3 interconnected critical incidents: Underpass Flooding (2.8ft) → Stalled Bus Blockage → Multi-Vehicle Collision.
            </p>
          </div>
        </div>
        <Link
          href="/admin/graph"
          className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
        >
          <span>Inspect In Graph</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center justify-between gap-4 p-3 rounded-xl bg-surface-200 border border-border">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Filter className="w-3.5 h-3.5" />
          <span>Filter Severity:</span>
          {["ALL", "CRITICAL", "HIGH", "MEDIUM", "LOW"].map((sev) => (
            <button
              key={sev}
              onClick={() => setSelectedSeverity(sev)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                selectedSeverity === sev
                  ? "bg-cyan-600 text-white font-semibold"
                  : "bg-surface-100 text-slate-300 hover:bg-surface-50"
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
        <div className="text-xs text-slate-400">
          Showing <strong>{filteredClusters.length}</strong> of {MOCK_INCIDENT_CLUSTERS.length} clusters
        </div>
      </div>

      {/* Incident Clusters Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredClusters.map((cluster) => (
          <Card
            key={cluster.id}
            glow={cluster.severity === "CRITICAL" ? "critical" : cluster.severity === "HIGH" ? "high" : "none"}
            className="flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/40">
                  #{cluster.clusterCode}
                </span>
                <SeverityIndicator severity={cluster.severity} />
              </div>

              <div>
                <h3 className="font-bold text-sm text-white line-clamp-1">{cluster.title}</h3>
                <div className="flex items-start gap-1.5 text-xs text-slate-400 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                  <span className="line-clamp-2">{cluster.addressText}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border/80 text-[11px]">
                <div className="p-2 rounded-lg bg-surface-300/80 border border-border">
                  <span className="text-slate-400 block">Citizen Reports</span>
                  <span className="text-sm font-bold text-white flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-orange-400" />
                    {cluster.citizenCount} Merged
                  </span>
                </div>
                <div className="p-2 rounded-lg bg-surface-300/80 border border-border">
                  <span className="text-slate-400 block">Current Status</span>
                  <span className="text-xs font-semibold text-cyan-300 block truncate">
                    {cluster.status}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-3 mt-3 border-t border-border flex items-center justify-between text-xs">
              <span className="text-slate-400 text-[11px] truncate max-w-[180px]">
                {cluster.assignedDepartment || "Unassigned"}
              </span>
              <Link
                href="/admin/clusters"
                className="text-cyan-400 hover:text-cyan-300 font-medium inline-flex items-center gap-1"
              >
                Inspect
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
