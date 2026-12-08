"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  Search,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Building2,
  Users,
  Clock,
  FileText,
  Video,
  Image as ImageIcon,
  Loader2,
  ShieldCheck,
  Calendar,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { SeverityIndicator } from "@/components/ui/SeverityIndicator";

interface TrackedReportData {
  referenceNumber: string;
  category: string;
  description: string;
  latitude: number;
  longitude: number;
  addressText: string;
  submittedAt: string;
  status: string;
  cluster: {
    clusterCode: string;
    title: string;
    severity: string;
    status: string;
    citizenCount: number;
    assignedDepartment: string;
    latestReportedAt: string;
  } | null;
  media: {
    id: string;
    mediaType: "IMAGE" | "VIDEO";
    url: string;
    fileName?: string;
  }[];
}

function TrackContent() {
  const searchParams = useSearchParams();
  const initialRef = searchParams.get("ref") || "CS-1042";

  const [searchInput, setSearchInput] = useState(initialRef);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reportData, setReportData] = useState<TrackedReportData | null>(null);

  const fetchReport = async (refCode: string) => {
    if (!refCode.trim()) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/reports?ref=${encodeURIComponent(refCode.trim())}`);
      if (!res.ok) {
        if (res.status === 404) {
          throw new Error(`No incident or report found with reference code "${refCode}".`);
        }
        throw new Error("Unable to fetch report status at this time.");
      }
      const data: TrackedReportData = await res.json();
      setReportData(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error querying report";
      setError(msg);
      setReportData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialRef) {
      fetchReport(initialRef);
    }
  }, [initialRef]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchReport(searchInput);
  };

  // Build dynamic lifecycle stages based on status
  const getTimelineStages = (status: string, citizenCount: number) => {
    const isVerified = status !== "PENDING";
    const isAssigned = status === "ASSIGNED" || status === "RESOLVED";
    const isResolved = status === "RESOLVED";

    return [
      {
        name: "Incident Submitted & Ingested",
        desc: "Citizen report logged and assigned reference ID.",
        done: true,
      },
      {
        name: "AI Spatial Verification & Clustering",
        desc: `Verified by spatial engine. Merged with ${citizenCount} citizen report(s).`,
        done: isVerified,
      },
      {
        name: "Municipal Department Dispatched",
        desc: "Field operations crew assigned to address the location.",
        done: isAssigned,
      },
      {
        name: "Field Remediation & Resolution",
        desc: isResolved
          ? "Hazard verified remediated and closed by field crew."
          : "Remediation in progress.",
        done: isResolved,
      },
    ];
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 py-2">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-white">Track Incident Status</h1>
        <p className="text-xs text-slate-400">
          Enter your citizen reference number (e.g. <code>CS-REP-8941</code>) or cluster code (e.g. <code>CS-1042</code>).
        </p>
      </div>

      {/* Search Input Box */}
      <form onSubmit={handleSearch} className="p-2 rounded-xl bg-surface-200 border border-border flex items-center gap-2">
        <Search className="w-4 h-4 text-slate-400 ml-3 shrink-0" />
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="e.g. CS-REP-1042-A or CS-1042..."
          className="bg-transparent flex-1 py-2 text-xs text-white placeholder-slate-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !searchInput.trim()}
          className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 shrink-0"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Track Ticket"}
        </button>
      </form>

      {/* Error Message */}
      {error && (
        <Card className="p-6 text-center space-y-2 border-red-500/40">
          <AlertCircle className="w-8 h-8 text-red-400 mx-auto" />
          <h3 className="text-sm font-bold text-white">Report Not Found</h3>
          <p className="text-xs text-slate-400">{error}</p>
          <div className="pt-2 text-[11px] text-slate-500">
            Tip: Try searching for seeded cluster <strong>CS-1042</strong> or submission <strong>CS-REP-1042-A</strong>.
          </div>
        </Card>
      )}

      {/* Report Details View */}
      {reportData && (
        <Card className="p-6 space-y-6">
          {/* Top Status Banner */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-border">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-cyan-400 bg-cyan-950 px-2.5 py-1 rounded border border-cyan-800">
                  REF #{reportData.referenceNumber}
                </span>
                {reportData.cluster && (
                  <SeverityIndicator severity={reportData.cluster.severity} size="sm" />
                )}
                <Badge variant={reportData.status === "RESOLVED" ? "success" : "warning"}>
                  {reportData.status}
                </Badge>
              </div>

              <h2 className="text-base font-bold text-white pt-1">
                {reportData.cluster?.title || `${reportData.category.toUpperCase()} Incident Report`}
              </h2>

              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span>{reportData.addressText}</span>
              </div>
            </div>

            {/* Cluster Stats Pill */}
            {reportData.cluster && (
              <div className="p-3 rounded-xl bg-orange-950/40 border border-orange-500/30 text-left sm:text-right min-w-[130px]">
                <span className="text-[10px] uppercase font-bold text-orange-400 block tracking-wider">
                  Associated Cluster
                </span>
                <span className="text-base font-black text-white">
                  #{reportData.cluster.clusterCode}
                </span>
                <span className="text-[11px] text-orange-300 flex items-center sm:justify-end gap-1 mt-0.5">
                  <Users className="w-3.5 h-3.5" />
                  {reportData.cluster.citizenCount} Reports
                </span>
              </div>
            )}
          </div>

          {/* Citizen Description Card */}
          <div className="p-4 rounded-xl bg-surface-200 border border-border space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <FileText className="w-3 h-3 text-cyan-400" />
              Citizen Submission Text
            </span>
            <p className="text-xs text-slate-200 leading-relaxed italic">
              &quot;{reportData.description}&quot;
            </p>
            <div className="pt-2 flex items-center justify-between text-[11px] text-slate-500 border-t border-border/60">
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3 text-slate-500" />
                Logged on {new Date(reportData.submittedAt).toLocaleString()}
              </span>
              <span>Category: <strong className="text-slate-300 capitalize">{reportData.category}</strong></span>
            </div>
          </div>

          {/* Evidence Attachments */}
          {reportData.media && reportData.media.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-cyan-400" />
                Attached Evidence Files ({reportData.media.length})
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {reportData.media.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-lg overflow-hidden border border-border bg-surface-300 aspect-video relative flex items-center justify-center"
                  >
                    {m.mediaType === "VIDEO" ? (
                      <video src={m.url} controls className="w-full h-full object-cover" />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={m.url} alt="Evidence" className="w-full h-full object-cover" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Lifecycle Progression Timeline */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              Resolution Lifecycle Progression
            </h3>

            <div className="relative pl-6 space-y-5 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-border">
              {getTimelineStages(
                reportData.cluster?.status || reportData.status,
                reportData.cluster?.citizenCount || 1
              ).map((stage, idx) => (
                <div key={idx} className="relative flex items-start gap-3">
                  <div
                    className={`absolute -left-6 top-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                      stage.done
                        ? "bg-emerald-500 border-emerald-400 text-white"
                        : "bg-surface-300 border-slate-600"
                    }`}
                  >
                    {stage.done && <CheckCircle2 className="w-3 h-3" />}
                  </div>
                  <div>
                    <h4 className={`text-xs font-bold ${stage.done ? "text-white" : "text-slate-500"}`}>
                      {stage.name}
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">{stage.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Assigned Department Footer */}
          {reportData.cluster?.assignedDepartment && (
            <div className="p-3.5 rounded-xl bg-surface-300/80 border border-border flex items-center gap-3">
              <Building2 className="w-5 h-5 text-cyan-400 shrink-0" />
              <div className="text-xs">
                <span className="text-slate-400 block">Responsible Municipal Unit:</span>
                <span className="font-semibold text-slate-200">
                  {reportData.cluster.assignedDepartment}
                </span>
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}

export default function TrackReportsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-xs text-slate-400 animate-pulse">
          Loading CivicShield Tracking Ledger...
        </div>
      }
    >
      <TrackContent />
    </Suspense>
  );
}
