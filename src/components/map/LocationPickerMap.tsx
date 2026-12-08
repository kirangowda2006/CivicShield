"use client";

import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import L from "leaflet";

interface LocationPickerMapProps {
  latitude: number;
  longitude: number;
  onLocationSelect: (lat: number, lng: number) => void;
  height?: string;
}

// Custom SVG Pin Icon for Location Picker
const createCustomPinIcon = () => {
  return L.divIcon({
    className: "custom-location-pin",
    html: `
      <div style="
        width: 32px;
        height: 32px;
        background: #0284C7;
        border: 2px solid #FFFFFF;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        box-shadow: 0 4px 12px rgba(2, 132, 199, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          width: 10px;
          height: 10px;
          background: #FFFFFF;
          border-radius: 50%;
          transform: rotate(45deg);
        "></div>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
  });
};

function MapClickHandler({ onLocationSelect }: { onLocationSelect: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function RecenterMap({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], map.getZoom());
  }, [lat, lng, map]);
  return null;
}

export default function LocationPickerMap({
  latitude,
  longitude,
  onLocationSelect,
  height = "260px",
}: LocationPickerMapProps) {
  const [mounted, setMounted] = useState(false);
  const [customIcon, setCustomIcon] = useState<L.DivIcon | null>(null);

  useEffect(() => {
    setMounted(true);
    setCustomIcon(createCustomPinIcon());
  }, []);

  if (!mounted || !customIcon) {
    return (
      <div
        style={{ height }}
        className="w-full rounded-xl bg-surface-300 border border-border flex items-center justify-center text-xs text-slate-400"
      >
        Initializing Interactive Map...
      </div>
    );
  }

  return (
    <div style={{ height }} className="w-full rounded-xl overflow-hidden border border-border relative z-0">
      <MapContainer
        center={[latitude, longitude]}
        zoom={16}
        scrollWheelZoom={false}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <RecenterMap lat={latitude} lng={longitude} />
        <MapClickHandler onLocationSelect={onLocationSelect} />
        <Marker
          position={[latitude, longitude]}
          icon={customIcon}
          draggable={true}
          eventHandlers={{
            dragend: (e) => {
              const marker = e.target;
              const position = marker.getLatLng();
              onLocationSelect(position.lat, position.lng);
            },
          }}
        />
      </MapContainer>
      <div className="absolute bottom-2 left-2 z-[400] bg-surface-300/90 backdrop-blur-sm border border-border px-2.5 py-1 rounded-md text-[10px] text-slate-300 pointer-events-none shadow">
        💡 Click or drag the pin to fine-tune incident spot
      </div>
    </div>
  );
}
