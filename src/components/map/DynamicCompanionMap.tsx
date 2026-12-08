"use client";

import dynamic from "next/dynamic";
import React from "react";

const CompanionMap = dynamic(() => import("./CompanionMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[520px] rounded-2xl bg-surface-300 border border-border flex items-center justify-center text-xs text-slate-400 animate-pulse">
      Loading CivicShield Spatial Radar...
    </div>
  ),
});

export default CompanionMap;
