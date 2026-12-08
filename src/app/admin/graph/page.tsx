"use client";

import React, { useState } from "react";
import {
  Network,
  ArrowRight,
  Sparkles,
  Info,
  MapPin,
  Clock,
  AlertTriangle,
  Layers,
  ChevronRight,
  Zap,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { SeverityIndicator } from "@/components/ui/SeverityIndicator";
import { MOCK_INCIDENT_CLUSTERS, MOCK_GRAPH_RELATIONSHIPS } from "@/lib/mockData";

export default function IncidentRelationshipGraphPage() {
  const [selectedEdge, setSelectedEdge] = useState(MOCK_GRAPH_RELATIONSHIPS[0]);
  const [selectedClusterId, setSelectedClusterId] = useState<string>("cluster-cs-1039");

  const selectedCluster = MOCK_INCIDENT_CLUSTERS.find((c) => c.id === selectedClusterId) || MOCK_INCIDENT_CLUSTERS[2];

  // Cascading chain nodes for Bellandur ORR corridor
  const chainNodes = [
    {
      id: "cluster-cs-1038",
      code: "CS-1038",
      title: "Heavy Rain & Cloudburst",
      severity: "HIGH",
      category: "waterlogging",
      location: "Koramangala 4th Block",
      citizenCount: 42,
      depth: 0,
    },
    {
      id: "cluster-cs-1039",
      code: "CS-1039",
      title: "Underpass Waterlogging (2.8ft)",
      severity: "CRITICAL",
      category: "waterlogging",
      location: "Bellandur EcoSpace Underpass",
      citizenCount: 68,
      depth: 1,
    },
    {
      id: "cluster-cs-1040",
      code: "CS-1040",
      title: "Arterial Road Blockage",
      severity: "CRITICAL",
      category: "accident",
      location: "ORR Central Corridor",
      citizenCount: 51,
      depth: 2,
    },
    {
      id: "cluster-cs-1041",
      code: "CS-1041",
      title: "Multi-Vehicle Pileup",
      severity: "CRITICAL",
      category: "accident",
      location: "ORR Devarabisanahalli",
      citizenCount: 19,
      depth: 3,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <Network className="w-6 h-6 text-purple-400" />
            <h1 className="text-xl lg:text-2xl font-bold tracking-tight text-white">
              AI Incident Relationship Graph
            </h1>
            <Badge variant="info">Causality & Cascade Detection</Badge>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Visualizing inter-incident dependency chains: discover how weather, infrastructural failures and road blockages trigger secondary crises.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-purple-300 bg-purple-950/60 px-3 py-1.5 rounded-lg border border-purple-500/30 flex items-center gap-1.5 font-medium">
            <Sparkles className="w-3.5 h-3.5" />
            4 Causal Edges Active
          </span>
        </div>
      </div>

      {/* Interactive Graph Canvas / Topology */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Graph Visual Canvas (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="p-6 rounded-2xl bg-surface-300 border border-slate-700/80 shadow-2xl relative overflow-hidden min-h-[460px] flex flex-col justify-between">
            {/* Background Grid Pattern */}
            <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-40 pointer-events-none" />

            <div className="relative z-10 flex items-center justify-between pb-3 border-b border-border/80">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Cascade Chain #1: Bellandur Arterial Corridor Flood
                </span>
              </div>
              <span className="text-[11px] text-slate-400 font-mono">Spatiotemporal Correlation: 94.6%</span>
            </div>

            {/* Visual Node Sequence */}
            <div className="relative z-10 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
              {chainNodes.map((node, index) => {
                const isSelected = selectedClusterId === node.id;
                return (
                  <React.Fragment key={node.id}>
                    {/* Node Card */}
                    <div
                      onClick={() => setSelectedClusterId(node.id)}
                      className={`w-full md:w-44 p-3.5 rounded-xl border transition-all cursor-pointer relative ${
                        isSelected
                          ? "bg-surface-50 border-purple-400 shadow-xl glow-cyan scale-105"
                          : "bg-surface-200/90 border-border hover:border-slate-500 hover:bg-surface-100"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-mono text-[10px] font-bold text-cyan-400">
                          #{node.code}
                        </span>
                        <SeverityIndicator severity={node.severity} size="sm" showDot={false} />
                      </div>
                      <h4 className="text-xs font-bold text-white line-clamp-2 leading-tight">
                        {node.title}
                      </h4>
                      <div className="flex items-center justify-between pt-2 mt-2 border-t border-border/80 text-[10px] text-slate-400">
                        <span>{node.citizenCount} Reports</span>
                        <span className="text-purple-300 font-semibold">Step {index + 1}</span>
                      </div>
                    </div>

                    {/* Edge Connector Arrow */}
                    {index < chainNodes.length - 1 && (
                      <div className="flex flex-col items-center justify-center shrink-0">
                        <div className="hidden md:flex flex-col items-center">
                          <span className="text-[9px] font-bold uppercase text-purple-400 bg-purple-950 px-1.5 py-0.5 rounded border border-purple-800 mb-1">
                            Caused
                          </span>
                          <ArrowRight className="w-5 h-5 text-purple-400 animate-pulse" />
                        </div>
                        <div className="md:hidden flex items-center gap-1 text-[10px] text-purple-400">
                          <span>↓ Triggered Next</span>
                        </div>
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {/* Example 2: Secondary Chain Pill */}
            <div className="relative z-10 p-3 rounded-xl bg-surface-200/80 border border-border flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" />
                <span className="font-medium text-slate-300">
                  Example 2: <strong>Sequential Streetlight Blackout (#CS-1043)</strong> proximate to <strong>Caved Asphalt (#CS-1042)</strong>
                </span>
              </div>
              <Badge variant="warning">Proximity Risk: 82%</Badge>
            </div>
          </div>
        </div>

        {/* Inspector Panel (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <Card className="p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Info className="w-4 h-4 text-purple-400" />
                Node Inspector
              </h3>
              <SeverityIndicator severity={selectedCluster.severity} size="sm" />
            </div>

            <div className="space-y-2">
              <span className="font-mono text-xs font-bold text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800">
                #{selectedCluster.clusterCode}
              </span>
              <h2 className="text-base font-bold text-white">{selectedCluster.title}</h2>
              <div className="flex items-start gap-1.5 text-xs text-slate-400">
                <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                <span>{selectedCluster.addressText}</span>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-surface-300/80 border border-border space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Citizen Volume:</span>
                <strong className="text-white">{selectedCluster.citizenCount} verified reports</strong>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Incident Status:</span>
                <strong className="text-cyan-300">{selectedCluster.status}</strong>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Assigned Unit:</span>
                <span className="text-slate-200 text-right text-[11px] font-medium">
                  {selectedCluster.assignedDepartment}
                </span>
              </div>
            </div>

            {/* AI Causal Inference Rationale */}
            <div className="space-y-2 pt-2 border-t border-border">
              <span className="text-[11px] font-bold uppercase text-purple-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                AI Causal Inference Engine
              </span>
              <p className="text-xs text-slate-300 leading-relaxed bg-purple-950/20 p-3 rounded-lg border border-purple-500/20">
                This incident was triggered by stormwater accumulation overflow from preceding node CS-1038 within 45 minutes of heavy cloudburst precipitation.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
