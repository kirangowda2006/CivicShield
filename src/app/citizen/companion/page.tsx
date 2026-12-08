"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Compass,
  AlertTriangle,
  MapPin,
  Play,
  Pause,
  RotateCcw,
  Radio,
  Filter,
  Navigation,
  X,
  Eye,
  CheckCircle2,
  Users,
  Building2,
  Search,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { SeverityIndicator } from "@/components/ui/SeverityIndicator";
import DynamicCompanionMap from "@/components/map/DynamicCompanionMap";
import { IncidentClusterDTO } from "@/lib/types";
import { haversineDistance, formatDistance } from "@/lib/geo";

// Predefined route points along Bengaluru Indiranagar corridor towards 100ft Rd Pothole (#CS-1042 at 12.9716, 77.6412)
const SIMULATED_ROUTE = [
  { lat: 12.9765, lng: 77.6412, name: "Indiranagar Club Road Junction" },
  { lat: 12.9752, lng: 77.6412, name: "Approaching 12th Main Crossing" },
  { lat: 12.9740, lng: 77.6412, name: "Indiranagar 100ft Road Entry" },
  { lat: 12.9730, lng: 77.6412, name: "Opposite Cafe Coffee Day" },
  { lat: 12.9723, lng: 77.6412, name: "300m from CS-1042 Hazard Zone" },
  { lat: 12.9719, lng: 77.6412, name: "Critical Proximity (150m)" },
  { lat: 12.9716, lng: 77.6412, name: "At Hazard Location (#CS-1042)" },
];

export default function MapsCompanionPage() {
  const [incidents, setIncidents] = useState<IncidentClusterDTO[]>([]);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number }>({
    lat: 12.9765,
    lng: 77.6412,
  });

  const [selectedIncident, setSelectedIncident] = useState<IncidentClusterDTO | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [severityFilter, setSeverityFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Simulation State
  const [isSimulating, setIsSimulating] = useState(false);
  const [routeStep, setRouteStep] = useState(0);

  // Proximity Alert State
  const [dismissedAlerts, setDismissedAlerts] = useState<Set<string>>(new Set());

  // Fetch real incidents from database API
  useEffect(() => {
    async function loadIncidents() {
      try {
        const res = await fetch("/api/incidents");
        const json = await res.json();
        if (json.data) {
          setIncidents(json.data);
          // Set default selected incident to CS-1042
          const cs1042 = json.data.find((c: IncidentClusterDTO) => c.clusterCode === "CS-1042");
          if (cs1042) setSelectedIncident(cs1042);
        }
      } catch (err) {
        console.warn("Failed to load live incidents:", err);
      }
    }
    loadIncidents();
  }, []);

  // Filtered incidents
  const filteredIncidents = useMemo(() => {
    return incidents.filter((inc) => {
      const matchesCat = categoryFilter === "ALL" || inc.category.toLowerCase() === categoryFilter.toLowerCase();
      const matchesSev = severityFilter === "ALL" || inc.severity === severityFilter;
      const matchesSearch =
        !searchQuery.trim() ||
        inc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inc.clusterCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (inc.addressText && inc.addressText.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCat && matchesSev && matchesSearch;
    });
  }, [incidents, categoryFilter, severityFilter, searchQuery]);

  // Compute closest active hazard and distance
  const { closestHazard, closestDistance } = useMemo(() => {
    let closest: IncidentClusterDTO | null = null;
    let minDist = Infinity;

    for (const inc of incidents) {
      if (inc.status === "RESOLVED") continue;
      const d = haversineDistance(userLocation.lat, userLocation.lng, inc.latitude, inc.longitude);
      if (d < minDist) {
        minDist = d;
        closest = inc;
      }
    }
    return { closestHazard: closest, closestDistance: minDist };
  }, [incidents, userLocation]);

  // Simulation drive loop
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isSimulating) {
      timer = setInterval(() => {
        setRouteStep((prev) => {
          const next = prev + 1;
          if (next >= SIMULATED_ROUTE.length) {
            setIsSimulating(false);
            return prev;
          }
          setUserLocation({
            lat: SIMULATED_ROUTE[next].lat,
            lng: SIMULATED_ROUTE[next].lng,
          });
          return next;
        });
      }, 1800);
    }
    return () => clearInterval(timer);
  }, [isSimulating]);

  const handleToggleSimulation = () => {
    if (routeStep >= SIMULATED_ROUTE.length - 1) {
      // restart
      setRouteStep(0);
      setUserLocation({ lat: SIMULATED_ROUTE[0].lat, lng: SIMULATED_ROUTE[0].lng });
      setDismissedAlerts(new Set());
      setIsSimulating(true);
    } else {
      setIsSimulating(!isSimulating);
    }
  };

  const handleResetSimulation = () => {
    setIsSimulating(false);
    setRouteStep(0);
    setUserLocation({ lat: SIMULATED_ROUTE[0].lat, lng: SIMULATED_ROUTE[0].lng });
    setDismissedAlerts(new Set());
  };

  // Check if within 300m alert zone
  const isAlertActive =
    closestHazard &&
    closestDistance <= 300 &&
    !dismissedAlerts.has(closestHazard.id);

  const dismissAlert = (id: string) => {
    setDismissedAlerts((prev) => new Set(Array.from(prev).concat(id)));
  };

  // Center selected incident on map
  const handleSelectIncident = (inc: IncidentClusterDTO) => {
    setSelectedIncident(inc);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <Compass className="w-6 h-6 text-cyan-400" />
            <h1 className="text-xl lg:text-2xl font-bold tracking-tight text-white">
              CivicShield Maps Companion
            </h1>
            <Badge variant="success">300m Hazard Radar</Badge>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time civic safety HUD for commuters. Displays active potholes, floodwaters and accident blackspots retrieved live from SQLite.
          </p>
        </div>

        {/* Driving Simulation Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleToggleSimulation}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold shadow-md transition-colors ${
              isSimulating
                ? "bg-amber-600 hover:bg-amber-500 text-white"
                : "bg-cyan-600 hover:bg-cyan-500 text-white"
            }`}
          >
            {isSimulating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isSimulating ? "Pause Simulation" : "Simulate 100ft Road Drive"}</span>
          </button>
          <button
            onClick={handleResetSimulation}
            className="p-2 bg-surface-50 hover:bg-surface-300 border border-border rounded-lg text-slate-300 transition-colors"
            title="Reset to route start"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 300M PROXIMITY ALERT HUD (Triggered when user is within 300m of an active hazard) */}
      {isAlertActive && closestHazard && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-red-950/90 via-red-900/50 to-surface-100 border-2 border-red-500 shadow-2xl glow-critical flex flex-col md:flex-row items-start md:items-center justify-between gap-4 animate-fadeIn">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-red-600 flex items-center justify-center text-white shrink-0 shadow-lg">
              <AlertTriangle className="w-7 h-7 animate-bounce" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-widest text-red-400">
                  ⚠️ 300-Metre Proximity Safety Warning
                </span>
                <SeverityIndicator severity={closestHazard.severity} size="sm" />
                <Badge variant="danger">{formatDistance(closestDistance)} Ahead</Badge>
              </div>
              <h2 className="text-base sm:text-lg font-black text-white mt-1">
                {closestHazard.title} — {Math.round(closestDistance)} metres ahead!
              </h2>
              <p className="text-xs text-red-200 mt-1">
                Reported by <strong>{closestHazard.citizenCount} citizens</strong> at {closestHazard.addressText}. Exercise caution and reduce speed.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end md:self-center shrink-0">
            <button
              onClick={() => handleSelectIncident(closestHazard)}
              className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-bold transition-colors shadow flex items-center gap-1"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Inspect Pin</span>
            </button>
            <button
              onClick={() => dismissAlert(closestHazard.id)}
              className="p-1.5 bg-black/40 hover:bg-black/60 border border-red-500/40 text-slate-300 hover:text-white rounded-lg text-xs"
              title="Dismiss Alert"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="p-3.5 rounded-xl bg-surface-200 border border-border flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 text-xs">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search hazards or streets..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-surface-300 border border-border rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-slate-400 text-[11px] font-semibold flex items-center gap-1">
            <Filter className="w-3 h-3" /> Category:
          </span>
          {["ALL", "pothole", "waterlogging", "accident", "streetlight"].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                categoryFilter === cat
                  ? "bg-cyan-600 text-white font-bold"
                  : "bg-surface-100 text-slate-300 hover:bg-surface-50"
              }`}
            >
              {cat === "ALL" ? "All" : cat.charAt(0).toUpperCase() + cat.slice(1)}
            </button>
          ))}

          <span className="text-slate-500 mx-1">|</span>

          <span className="text-slate-400 text-[11px] font-semibold">Severity:</span>
          {["ALL", "CRITICAL", "HIGH", "MEDIUM"].map((sev) => (
            <button
              key={sev}
              onClick={() => setSeverityFilter(sev)}
              className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                severityFilter === sev
                  ? "bg-cyan-600 text-white font-bold"
                  : "bg-surface-100 text-slate-300 hover:bg-surface-50"
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Interactive Map + Incident Inspector Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Map Container (8 cols) */}
        <div className="lg:col-span-8 space-y-2">
          <DynamicCompanionMap
            userLocation={userLocation}
            incidents={filteredIncidents}
            selectedIncident={selectedIncident}
            onSelectIncident={handleSelectIncident}
            height="540px"
            proximityRadiusMetres={300}
          />

          {/* Telemetry Footer */}
          <div className="p-3 rounded-xl bg-surface-200 border border-border flex items-center justify-between text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span>
                Simulated Point: <strong>{SIMULATED_ROUTE[routeStep]?.name || "Custom Point"}</strong>
              </span>
            </div>
            <span>
              Nearest Hazard:{" "}
              <strong className="text-amber-400">{formatDistance(closestDistance)}</strong>
            </span>
          </div>
        </div>

        {/* Selected Incident Deep-Dive Panel (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          {selectedIncident ? (
            <Card className="p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <span className="font-mono text-xs font-bold text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800">
                  #{selectedIncident.clusterCode}
                </span>
                <SeverityIndicator severity={selectedIncident.severity} size="sm" />
              </div>

              <div>
                <h3 className="text-base font-bold text-white">{selectedIncident.title}</h3>
                <div className="flex items-start gap-1.5 text-xs text-slate-400 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                  <span>{selectedIncident.addressText}</span>
                </div>
              </div>

              {/* Distance from commuter */}
              <div className="p-3 rounded-xl bg-cyan-950/40 border border-cyan-500/30 flex items-center justify-between text-xs">
                <span className="text-slate-300 font-medium">Distance from your position:</span>
                <span className="font-mono text-sm font-black text-cyan-300">
                  {formatDistance(
                    haversineDistance(
                      userLocation.lat,
                      userLocation.lng,
                      selectedIncident.latitude,
                      selectedIncident.longitude
                    )
                  )}
                </span>
              </div>

              <div className="space-y-2 text-xs divide-y divide-border/60">
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-400">Citizen Backing:</span>
                  <span className="font-bold text-orange-400 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    {selectedIncident.citizenCount} Merged Reports
                  </span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-400">Lifecycle Status:</span>
                  <Badge variant="outline">{selectedIncident.status}</Badge>
                </div>
                <div className="py-1.5 space-y-0.5">
                  <span className="text-slate-400 block">Assigned Authority:</span>
                  <span className="text-slate-200 font-medium flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span className="truncate">{selectedIncident.assignedDepartment}</span>
                  </span>
                </div>
              </div>

              {/* Sample Evidence Submissions */}
              {selectedIncident.reports && selectedIncident.reports.length > 0 && (
                <div className="pt-2 border-t border-border space-y-1.5">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">
                    Recent Citizen Evidence
                  </span>
                  <p className="text-xs text-slate-300 bg-surface-300/80 p-2.5 rounded-lg border border-border italic leading-relaxed">
                    &quot;{selectedIncident.reports[0].description}&quot;
                  </p>
                </div>
              )}
            </Card>
          ) : (
            <Card className="p-8 text-center text-slate-400 text-xs space-y-2">
              <MapPin className="w-8 h-8 text-slate-600 mx-auto" />
              <p>Click any incident pin on the map to inspect its distance, severity and evidence.</p>
            </Card>
          )}

          {/* Quick List of Nearby Hazards */}
          <div className="space-y-2">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1">
              Active Grid Incidents ({filteredIncidents.length})
            </h4>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {filteredIncidents.map((inc) => {
                const dist = haversineDistance(
                  userLocation.lat,
                  userLocation.lng,
                  inc.latitude,
                  inc.longitude
                );
                return (
                  <div
                    key={inc.id}
                    onClick={() => handleSelectIncident(inc)}
                    className={`p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                      selectedIncident?.id === inc.id
                        ? "bg-surface-50 border-cyan-500 shadow-md"
                        : "bg-surface-200 border-border hover:bg-surface-100"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono text-[10px] font-bold text-cyan-400">
                        #{inc.clusterCode}
                      </span>
                      <span className="text-amber-400 font-bold text-[11px]">
                        {formatDistance(dist)}
                      </span>
                    </div>
                    <h5 className="font-bold text-white line-clamp-1">{inc.title}</h5>
                    <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                      {inc.addressText}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
