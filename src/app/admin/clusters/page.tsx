"use client";

import React, { useState } from "react";
import {
  Boxes,
  Users,
  MapPin,
  Clock,
  Layers,
  Sparkles,
  GitMerge,
  Scissors,
  CheckCircle2,
  FileText,
  Image as ImageIcon,
  Check,
  AlertCircle,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { SeverityIndicator } from "@/components/ui/SeverityIndicator";
import { MOCK_INCIDENT_CLUSTERS } from "@/lib/mockData";
import { IncidentClusterDTO } from "@/lib/types";

export default function DuplicateClustersPage() {
  const [selectedCluster, setSelectedCluster] = useState<IncidentClusterDTO>(
    MOCK_INCIDENT_CLUSTERS[0] // CS-1042 by default
  );
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const handleMergeAction = () => {
    setActionNotice("AI Cluster #CS-1042 integrity re-verified. 37 citizen reports grouped with 98% spatial-semantic confidence.");
    setTimeout(() => setActionNotice(null), 4000);
  };

  const handleSplitAction = () => {
    setActionNotice("Manual Override Activated: Report #rep-1042-03 split into a separate review ticket.");
    setTimeout(() => setActionNotice(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <Boxes className="w-6 h-6 text-orange-400" />
            <h1 className="text-xl lg:text-2xl font-bold tracking-tight text-white">
              Duplicate Incident Clusters
            </h1>
            <Badge variant="warning">AI Deduplication Engine</Badge>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Grouping multiple citizen reports into single actionable physical incident records using location, category & text similarity.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleMergeAction}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-sm transition-colors"
          >
            <GitMerge className="w-3.5 h-3.5" />
            Re-Cluster AI Radius
          </button>
        </div>
      </div>

      {actionNotice && (
        <div className="p-3 rounded-lg bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{actionNotice}</span>
        </div>
      )}

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Clusters List (5 cols) */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Active Incident Clusters ({MOCK_INCIDENT_CLUSTERS.length})
            </h2>
            <span className="text-[11px] text-slate-400">Sorted by Citizen Volume</span>
          </div>

          <div className="space-y-2.5">
            {MOCK_INCIDENT_CLUSTERS.map((cluster) => {
              const isSelected = selectedCluster.id === cluster.id;
              return (
                <div
                  key={cluster.id}
                  onClick={() => setSelectedCluster(cluster)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? "bg-surface-50 border-cyan-500/60 shadow-lg glow-cyan"
                      : "bg-surface-200/90 border-border hover:bg-surface-100"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-xs font-bold text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/40">
                      #{cluster.clusterCode}
                    </span>
                    <SeverityIndicator severity={cluster.severity} size="sm" />
                  </div>

                  <h3 className="text-sm font-bold text-white line-clamp-1">{cluster.title}</h3>
                  <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">{cluster.addressText}</p>

                  <div className="flex items-center justify-between pt-2.5 mt-2.5 border-t border-border/80 text-[11px]">
                    <span className="flex items-center gap-1.5 font-bold text-orange-400">
                      <Users className="w-3.5 h-3.5" />
                      {cluster.citizenCount} Citizens Merged
                    </span>
                    <span className="text-slate-400">
                      Category: <strong className="text-slate-300 capitalize">{cluster.category}</strong>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Selected Cluster Deep-Dive (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <Card className="p-6 space-y-6">
            {/* Cluster Header */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-border">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-bold text-cyan-400 bg-cyan-950 px-2.5 py-1 rounded border border-cyan-800">
                    INCIDENT #{selectedCluster.clusterCode}
                  </span>
                  <SeverityIndicator severity={selectedCluster.severity} size="md" />
                  <Badge variant="outline">{selectedCluster.status}</Badge>
                </div>
                <h2 className="text-lg font-bold text-white mt-2">{selectedCluster.title}</h2>
                <div className="flex items-center gap-1.5 text-xs text-slate-300 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span>{selectedCluster.addressText}</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-orange-950/40 border border-orange-500/30 text-right sm:min-w-[140px]">
                <span className="text-[10px] uppercase font-bold text-orange-400 block tracking-wider">
                  Aggregated Voice
                </span>
                <span className="text-2xl font-black text-white flex items-center justify-end gap-1">
                  <Users className="w-5 h-5 text-orange-400" />
                  {selectedCluster.citizenCount}
                </span>
                <span className="text-[10px] text-slate-400 block">Citizen reports unified</span>
              </div>
            </div>

            {/* AI Deduping Telemetry Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-xl bg-surface-300/80 border border-border">
              <div className="space-y-0.5">
                <span className="text-[10px] font-semibold uppercase text-slate-400 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-cyan-400" />
                  Spatial Cluster Radius
                </span>
                <p className="text-xs font-bold text-white">48.2 metres (Haversine)</p>
              </div>

              <div className="space-y-0.5">
                <span className="text-[10px] font-semibold uppercase text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-emerald-400" />
                  Reporting Span
                </span>
                <p className="text-xs font-bold text-white">First: 8:32 AM • Latest: 11:45 AM</p>
              </div>

              <div className="space-y-0.5">
                <span className="text-[10px] font-semibold uppercase text-slate-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-purple-400" />
                  Mean Match Confidence
                </span>
                <p className="text-xs font-bold text-purple-300">94.3% Similarity</p>
              </div>
            </div>

            {/* Individual Submissions Evidence Ledger */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-cyan-400" />
                  Unified Citizen Submissions ({selectedCluster.reports?.length || 3} of {selectedCluster.citizenCount} sampled)
                </h3>
                <span className="text-[11px] text-slate-400">All submissions preserved for audit</span>
              </div>

              <div className="space-y-2.5">
                {(selectedCluster.reports || []).map((rep, idx) => (
                  <div
                    key={rep.id}
                    className="p-3.5 rounded-lg bg-surface-200 border border-border/80 space-y-2 hover:border-slate-600 transition-colors"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-slate-400 font-semibold">Report #{idx + 1} ({rep.id})</span>
                        <span className="text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/40 font-semibold">
                          {(rep.confidenceScore * 100).toFixed(0)}% Match
                        </span>
                      </div>
                      <span className="text-slate-400">Lat: {rep.latitude.toFixed(4)}, Lng: {rep.longitude.toFixed(4)}</span>
                    </div>

                    <p className="text-xs text-slate-200 leading-relaxed italic">
                      &quot;{rep.description}&quot;
                    </p>

                    <div className="flex items-center justify-between pt-2 border-t border-border/60 text-[11px]">
                      <span className="text-slate-400 flex items-center gap-1">
                        <ImageIcon className="w-3 h-3 text-slate-500" />
                        1 photo attachment verified
                      </span>
                      <button
                        onClick={handleSplitAction}
                        className="text-[11px] text-slate-400 hover:text-orange-400 flex items-center gap-1 transition-colors"
                        title="Split this submission if falsely matched"
                      >
                        <Scissors className="w-3 h-3" />
                        Split from cluster
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Department Assignment & SLA Footer */}
            <div className="pt-4 border-t border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Assigned Municipal Unit</span>
                <span className="text-xs font-semibold text-cyan-300">
                  {selectedCluster.assignedDepartment || "BBMP Road Infrastructure Division (East)"}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleMergeAction}
                  className="px-3 py-1.5 rounded-lg bg-surface-50 hover:bg-surface-300 border border-border text-xs font-medium text-slate-200 transition-colors flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  Approve Cluster Fidelity
                </button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
