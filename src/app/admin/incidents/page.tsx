"use client";

import React, { useState } from "react";
import {
  ListTodo,
  Search,
  Filter,
  Download,
  CheckCircle2,
  Clock,
  ArrowUpDown,
  SlidersHorizontal,
  ChevronRight,
  MapPin,
  Building2,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { SeverityIndicator } from "@/components/ui/SeverityIndicator";
import { MOCK_INCIDENT_CLUSTERS } from "@/lib/mockData";
import { IncidentStatus } from "@/lib/types";

export default function IncidentManagementPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [clusters, setClusters] = useState(MOCK_INCIDENT_CLUSTERS);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const filtered = clusters.filter((c) => {
    const matchesSearch =
      c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.clusterCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.addressText && c.addressText.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = statusFilter === "ALL" || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleStatusChange = (id: string, newStatus: IncidentStatus) => {
    setClusters((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: newStatus } : c))
    );
    setSuccessToast(`Incident status updated to "${newStatus}"`);
    setTimeout(() => setSuccessToast(null), 3000);
  };

  const exportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(clusters, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `civicshield_incidents_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    setSuccessToast("All incident cluster records exported as JSON successfully!");
    setTimeout(() => setSuccessToast(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <ListTodo className="w-6 h-6 text-cyan-400" />
            <h1 className="text-xl lg:text-2xl font-bold tracking-tight text-white">
              Incident Management
            </h1>
            <Badge variant="default">{filtered.length} Clusters</Badge>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Departmental routing, status lifecycle progression, and verified citizen report auditing.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={exportData}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-50 hover:bg-surface-300 border border-border text-xs font-medium text-slate-200 transition-colors shadow-sm"
          >
            <Download className="w-3.5 h-3.5 text-slate-400" />
            Export Data
          </button>
        </div>
      </div>

      {successToast && (
        <div className="p-3 rounded-lg bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Search and Filters Bar */}
      <div className="p-4 rounded-xl bg-surface-200 border border-border flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search code, title, or address (e.g. CS-1042)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-surface-300 border border-border rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
          />
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400 hidden sm:inline">Status Filter:</span>
          {["ALL", "REPORTED", "VERIFIED", "ASSIGNED", "RESOLVED"].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                statusFilter === status
                  ? "bg-cyan-600 text-white font-semibold"
                  : "bg-surface-100 text-slate-300 hover:bg-surface-50"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Incident Table Card */}
      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-surface-300/80 border-b border-border text-[11px] font-semibold uppercase text-slate-400 tracking-wider">
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Incident Title & Location</th>
                <th className="py-3 px-4">Severity</th>
                <th className="py-3 px-4">Citizen Reports</th>
                <th className="py-3 px-4">Assigned Department</th>
                <th className="py-3 px-4">Lifecycle Status</th>
                <th className="py-3 px-4 text-right">Quick Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filtered.map((cluster) => (
                <tr key={cluster.id} className="hover:bg-surface-50/60 transition-colors">
                  <td className="py-3.5 px-4 font-mono font-bold text-cyan-400 whitespace-nowrap">
                    #{cluster.clusterCode}
                  </td>
                  <td className="py-3.5 px-4 max-w-xs">
                    <p className="font-bold text-white line-clamp-1">{cluster.title}</p>
                    <p className="text-[11px] text-slate-400 line-clamp-1 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                      {cluster.addressText}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <SeverityIndicator severity={cluster.severity} size="sm" />
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-orange-400 whitespace-nowrap">
                    {cluster.citizenCount} Merged
                  </td>
                  <td className="py-3.5 px-4 text-slate-300 text-[11px] max-w-[200px]">
                    <span className="flex items-center gap-1">
                      <Building2 className="w-3 h-3 text-slate-500 shrink-0" />
                      <span className="truncate">{cluster.assignedDepartment || "Pending"}</span>
                    </span>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <select
                      value={cluster.status}
                      onChange={(e) => handleStatusChange(cluster.id, e.target.value as IncidentStatus)}
                      className="bg-surface-300 border border-border rounded px-2 py-1 text-[11px] text-slate-200 focus:outline-none focus:border-cyan-500"
                    >
                      <option value="REPORTED">REPORTED</option>
                      <option value="VERIFIED">VERIFIED</option>
                      <option value="ASSIGNED">ASSIGNED</option>
                      <option value="RESOLVED">RESOLVED</option>
                    </select>
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <button
                      onClick={() => handleStatusChange(cluster.id, "RESOLVED")}
                      className="px-2.5 py-1 bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 border border-emerald-500/30 rounded text-[11px] font-semibold transition-colors"
                    >
                      Mark Resolved
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
