import React from "react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  glow?: "none" | "critical" | "high" | "cyan";
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = "",
  glow = "none",
  onClick,
}) => {
  const glowClass = {
    none: "",
    critical: "glow-critical border-red-500/40",
    high: "glow-high border-orange-500/30",
    cyan: "glow-cyan border-cyan-500/30",
  }[glow];

  return (
    <div
      onClick={onClick}
      className={`bg-surface-100/90 backdrop-blur-sm border border-border/80 rounded-xl p-5 shadow-lg transition-all duration-200 ${glowClass} ${
        onClick ? "cursor-pointer hover:border-slate-600 hover:bg-surface-50" : ""
      } ${className}`}
    >
      {children}
    </div>
  );
};
