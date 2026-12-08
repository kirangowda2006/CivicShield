"use client";

import dynamic from "next/dynamic";
import React from "react";

const LocationPickerMap = dynamic(() => import("./LocationPickerMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-64 rounded-xl bg-surface-300 border border-border flex items-center justify-center text-xs text-slate-400 animate-pulse">
      Loading OpenStreetMap Leaflet Engine...
    </div>
  ),
});

export default LocationPickerMap;
