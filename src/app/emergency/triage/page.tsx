"use client";

import React, { useState } from "react";
import {
  AlertOctagon,
  Siren,
  PhoneCall,
  Navigation,
  Clock,
  MapPin,
  CheckCircle2,
  Users,
  Flame,
  Truck,
  ShieldAlert,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { SeverityIndicator } from "@/components/ui/SeverityIndicator";
import { MOCK_INCIDENT_CLUSTERS } from "@/lib/mockData";

export default function EmergencyTriagePage() {
  const [dispatchStatus, setDispatchStatus] = useState<Record<string, string>>({
    "cluster-cs-1039": "En Route (Unit Alpha-1)",
    "cluster-cs-1040": "On Scene (Traffic Heavy Tow)",
    "cluster-cs-1041": "Dispatched (108 Ambulance #14)",
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Filter strictly to CRITICAL and HIGH
  const emergencyIncidents = MOCK_INCIDENT_CLUSTERS.filter(
    (c) => c.severity === "CRITICAL" || c.severity === "HIGH"
  );

  const handleDispatch = (clusterId: string, unitName: string) => {
    setDispatchStatus((prev) => ({
      ...prev,
      [clusterId]: `Dispatched (${unitName})`,
    }));
    setToastMessage(`Emergency Unit "${unitName}" dispatched to incident location.`);
    setTimeout(() => setToastMessage(null), 3500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-1 rounded-lg bg-red-950 border border-red-500/50">
              <Siren className="w-6 h-6 text-red-500 animate-pulse" />
            </div>
            <h1 className="text-xl lg:text-2xl font-black tracking-tight text-white">
              Live Emergency Response Triage
            </h1>
            <Badge variant="danger">{emergencyIncidents.length} Critical Emergencies</Badge>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Dedicated triage HUD for 108 Ambulance, Fire & Rescue, and Police emergency response units.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 rounded-lg bg-red-950/80 border border-red-500/40 text-red-300 text-xs font-bold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
            <span>DISPATCH NETWORK ONLINE</span>
          </div>
        </div>
      </div>

      {toastMessage && (
        <div className="p-3.5 rounded-xl bg-red-950/90 border border-red-500/50 text-red-200 text-xs font-semibold flex items-center gap-2 shadow-xl animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-red-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Emergency Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {emergencyIncidents.map((incident) => {
          const currentUnit = dispatchStatus[incident.id] || "Pending Dispatch";
          const isCritical = incident.severity === "CRITICAL";

          return (
            <Card
              key={incident.id}
              glow={isCritical ? "critical" : "high"}
              className="flex flex-col justify-between border-red-500/30 space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-black text-red-400 bg-red-950/80 px-2 py-0.5 rounded border border-red-800">
                    #{incident.clusterCode}
                  </span>
                  <SeverityIndicator severity={incident.severity} size="md" />
                </div>

                <div>
                  <h3 className="text-base font-extrabold text-white leading-tight">
                    {incident.title}
                  </h3>
                  <p className="text-xs text-slate-300 flex items-start gap-1.5 mt-1.5">
                    <MapPin className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
                    <span>{incident.addressText}</span>
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-surface-300/90 border border-border space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Citizen Backing:</span>
                    <strong className="text-orange-400">{incident.citizenCount} verified callers</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Target Agency:</span>
                    <span className="text-slate-200 font-medium truncate max-w-[170px]">
                      {incident.assignedDepartment}
                    </span>
                  </div>
                </div>

                {/* Dispatch Unit Status */}
                <div className="p-3 rounded-lg bg-red-950/30 border border-red-500/20 text-xs">
                  <span className="text-[10px] font-bold uppercase text-red-400 block tracking-wider">
                    Unit Response Telemetry
                  </span>
                  <div className="flex items-center justify-between mt-1">
                    <span className="font-bold text-white flex items-center gap-1.5">
                      <Truck className="w-4 h-4 text-cyan-400" />
                      {currentUnit}
                    </span>
                    <span className="text-[11px] text-emerald-400 font-semibold">Priority 1</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-border/80 flex items-center gap-2">
                <button
                  onClick={() => handleDispatch(incident.id, "Emergency Rescue Unit 02")}
                  className="flex-1 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-bold transition-colors shadow-md flex items-center justify-center gap-1.5"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Dispatch Unit</span>
                </button>
                <button
                  onClick={() => {
                    setToastMessage("Connecting simulated secure channel to field responder...");
                    setTimeout(() => setToastMessage(null), 3000);
                  }}
                  className="p-2 bg-surface-50 hover:bg-surface-300 border border-border rounded-lg text-slate-300 transition-colors"
                  title="Contact Field Unit"
                >
                  <PhoneCall className="w-3.5 h-3.5 text-emerald-400" />
                </button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
