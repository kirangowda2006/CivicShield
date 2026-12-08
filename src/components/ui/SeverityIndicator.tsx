import React from "react";
import { IncidentSeverity } from "@/lib/types";

interface SeverityIndicatorProps {
  severity: IncidentSeverity | string;
  size?: "sm" | "md" | "lg";
  showDot?: boolean;
}

export const SeverityIndicator: React.FC<SeverityIndicatorProps> = ({
  severity,
  size = "md",
  showDot = true,
}) => {
  const sev = (severity || "LOW").toUpperCase() as IncidentSeverity;

  const styleMap: Record<
    IncidentSeverity,
    { text: string; bg: string; border: string; dot: string; pulse: string }
  > = {
    LOW: {
      text: "text-emerald-400",
      bg: "bg-emerald-950/40",
      border: "border-emerald-500/30",
      dot: "bg-emerald-400",
      pulse: "bg-emerald-400/30",
    },
    MEDIUM: {
      text: "text-amber-400",
      bg: "bg-amber-950/40",
      border: "border-amber-500/30",
      dot: "bg-amber-400",
      pulse: "bg-amber-400/30",
    },
    HIGH: {
      text: "text-orange-400",
      bg: "bg-orange-950/40",
      border: "border-orange-500/30",
      dot: "bg-orange-400",
      pulse: "bg-orange-400/30",
    },
    CRITICAL: {
      text: "text-red-400",
      bg: "bg-red-950/50",
      border: "border-red-500/40",
      dot: "bg-red-400",
      pulse: "bg-red-400/40",
    },
  };

  const current = styleMap[sev] || styleMap.LOW;

  const sizeClasses = {
    sm: "text-xs px-2 py-0.5",
    md: "text-xs px-2.5 py-1",
    lg: "text-sm px-3 py-1.5 font-semibold",
  }[size];

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-full border ${current.bg} ${current.border} ${current.text} ${sizeClasses}`}
    >
      {showDot && (
        <span className="relative flex h-2 w-2">
          {sev === "CRITICAL" && (
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${current.pulse}`}
            />
          )}
          <span className={`relative inline-flex rounded-full h-2 w-2 ${current.dot}`} />
        </span>
      )}
      {sev}
    </span>
  );
};
