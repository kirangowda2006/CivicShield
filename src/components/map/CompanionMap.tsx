"use client";

import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from "react-leaflet";
import L from "leaflet";
import { IncidentClusterDTO } from "@/lib/types";
import { haversineDistance, formatDistance } from "@/lib/geo";

interface CompanionMapProps {
  userLocation: { lat: number; lng: number };
  incidents: IncidentClusterDTO[];
  selectedIncident: IncidentClusterDTO | null;
  onSelectIncident: (incident: IncidentClusterDTO) => void;
  height?: string;
  proximityRadiusMetres?: number;
}

// Marker style generator based on severity
const getSeverityColor = (severity: string) => {
  switch (severity?.toUpperCase()) {
    case "CRITICAL":
      return "#EF4444";
    case "HIGH":
      return "#F97316";
    case "MEDIUM":
      return "#F59E0B";
    default:
      return "#10B981";
  }
};

const createIncidentPin = (severity: string, code: string) => {
  const color = getSeverityColor(severity);
  const isCritical = severity?.toUpperCase() === "CRITICAL";

  return L.divIcon({
    className: "custom-incident-marker",
    html: `
      <div style="position: relative; display: flex; flex-direction: column; align-items: center;">
        ${
          isCritical
            ? `<div style="
                position: absolute;
                width: 36px;
                height: 36px;
                border-radius: 50%;
                background: rgba(239, 68, 68, 0.4);
                animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;
                top: -4px;
              "></div>`
            : ""
        }
        <div style="
          width: 28px;
          height: 28px;
          background: ${color};
          border: 2px solid #FFFFFF;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #FFFFFF;
          font-weight: 800;
          font-size: 10px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.5);
        ">
          !
        </div>
        <div style="
          margin-top: 2px;
          background: #090D16;
          border: 1px solid ${color};
          border-radius: 4px;
          padding: 1px 4px;
          color: ${color};
          font-size: 9px;
          font-family: monospace;
          font-weight: bold;
          white-space: nowrap;
          box-shadow: 0 2px 6px rgba(0,0,0,0.6);
        ">
          #${code}
        </div>
      </div>
    `,
    iconSize: [36, 44],
    iconAnchor: [18, 28],
  });
};

const createUserLocationIcon = () => {
  return L.divIcon({
    className: "custom-user-marker",
    html: `
      <div style="position: relative; display: flex; align-items: center; justify-content: center;">
        <div style="
          position: absolute;
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: rgba(14, 165, 233, 0.35);
          animation: pulse 2s infinite;
        "></div>
        <div style="
          width: 20px;
          height: 20px;
          background: #0284C7;
          border: 3px solid #FFFFFF;
          border-radius: 50%;
          box-shadow: 0 0 16px rgba(2, 132, 199, 0.8);
        "></div>
      </div>
    `,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
  });
};

function AutoCenter({ center }: { center: { lat: number; lng: number } }) {
  const map = useMap();
  useEffect(() => {
    map.panTo([center.lat, center.lng], { animate: true, duration: 0.8 });
  }, [center, map]);
  return null;
}

export default function CompanionMap({
  userLocation,
  incidents,
  selectedIncident,
  onSelectIncident,
  height = "520px",
  proximityRadiusMetres = 300,
}: CompanionMapProps) {
  const [mounted, setMounted] = useState(false);
  const [userIcon, setUserIcon] = useState<L.DivIcon | null>(null);

  useEffect(() => {
    setMounted(true);
    setUserIcon(createUserLocationIcon());
  }, []);

  if (!mounted || !userIcon) {
    return (
      <div
        style={{ height }}
        className="w-full rounded-2xl bg-surface-300 border border-border flex items-center justify-center text-xs text-slate-400"
      >
        Initializing CivicShield Companion Radar...
      </div>
    );
  }

  return (
    <div style={{ height }} className="w-full rounded-2xl overflow-hidden border border-border relative z-0 shadow-2xl">
      <MapContainer
        center={[userLocation.lat, userLocation.lng]}
        zoom={15}
        scrollWheelZoom={true}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <AutoCenter center={userLocation} />

        {/* 300m Proximity Radar Circle around user */}
        <Circle
          center={[userLocation.lat, userLocation.lng]}
          radius={proximityRadiusMetres}
          pathOptions={{
            color: "#06B6D4",
            fillColor: "#06B6D4",
            fillOpacity: 0.08,
            weight: 1.5,
            dashArray: "4, 6",
          }}
        />

        {/* User Location Marker */}
        <Marker position={[userLocation.lat, userLocation.lng]} icon={userIcon}>
          <Popup>
            <div className="text-xs p-1">
              <strong className="text-cyan-400 block font-bold">Your Live Position</strong>
              <span className="text-slate-300 text-[11px]">300m Safety Radar Active</span>
            </div>
          </Popup>
        </Marker>

        {/* Incident Cluster Markers from Database */}
        {incidents.map((incident) => {
          const distance = haversineDistance(
            userLocation.lat,
            userLocation.lng,
            incident.latitude,
            incident.longitude
          );
          const icon = createIncidentPin(incident.severity, incident.clusterCode);

          return (
            <Marker
              key={incident.id}
              position={[incident.latitude, incident.longitude]}
              icon={icon}
              eventHandlers={{
                click: () => onSelectIncident(incident),
              }}
            >
              <Popup>
                <div className="p-1 space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-[10px] font-bold text-cyan-400">
                      #{incident.clusterCode}
                    </span>
                    <span
                      style={{ color: getSeverityColor(incident.severity) }}
                      className="font-bold text-[10px] uppercase"
                    >
                      {incident.severity}
                    </span>
                  </div>
                  <h4 className="font-bold text-white text-xs leading-snug">{incident.title}</h4>
                  <p className="text-[11px] text-slate-300">{incident.addressText}</p>
                  <div className="pt-1.5 border-t border-border flex items-center justify-between text-[10px] text-slate-400">
                    <span>{incident.citizenCount} Citizens</span>
                    <strong className="text-amber-400">{formatDistance(distance)} away</strong>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Map Legend Overlay */}
      <div className="absolute top-3 right-3 z-[400] bg-surface-200/90 backdrop-blur-md border border-border px-3 py-2 rounded-xl text-[10px] space-y-1 shadow-lg pointer-events-none">
        <span className="font-bold uppercase text-slate-400 block tracking-wider">Severity Legend</span>
        <div className="flex items-center gap-3 text-slate-300 font-medium">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500" /> Critical
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500" /> High
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Medium
          </span>
        </div>
      </div>
    </div>
  );
}
