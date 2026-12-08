import React from "react";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "outline" | "success" | "warning" | "danger" | "info";
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = "default",
  className = "",
}) => {
  const variantStyles = {
    default: "bg-surface-50 text-slate-300 border-border",
    outline: "bg-transparent text-slate-300 border-border",
    success: "bg-emerald-950/40 text-emerald-400 border-emerald-500/30",
    warning: "bg-amber-950/40 text-amber-400 border-amber-500/30",
    danger: "bg-red-950/40 text-red-400 border-red-500/30",
    info: "bg-cyan-950/40 text-cyan-400 border-cyan-500/30",
  }[variant];

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${variantStyles} ${className}`}
    >
      {children}
    </span>
  );
};
