import React from "react";

export function Badge({ children, variant = "neutral", className = "", size = "md" }) {
  const base = "inline-flex items-center font-medium rounded-full transition-colors";
  
  const sizeClasses = {
    sm: "px-2 py-0.5 text-xs",
    md: "px-2.5 py-1 text-xs",
    lg: "px-3 py-1.5 text-sm",
  };

  const variants = {
    bullish: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
    bearish: "bg-rose-500/10 text-rose-400 border border-rose-500/20",
    neutral: "bg-slate-500/10 text-slate-300 border border-slate-500/20",
    blue: "bg-sky-500/10 text-sky-400 border border-sky-500/20",
    amber: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
    purple: "bg-purple-500/10 text-purple-400 border border-purple-500/20",
  };

  return (
    <span className={`${base} ${sizeClasses[size] || sizeClasses.md} ${variants[variant] || variants.neutral} ${className}`}>
      {children}
    </span>
  );
}

export function Skeleton({ className = "" }) {
  return <div className={`animate-pulse bg-slate-800/60 rounded-md ${className}`} />;
}
