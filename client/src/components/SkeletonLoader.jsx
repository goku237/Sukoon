import React from "react";

export default function SkeletonLoader({ lines = 2, className = "" }) {
  return (
    <div className={`animate-pulse space-y-3 ${className}`}>
      {[...Array(lines)].map((_, i) => (
        <div
          key={i}
          className={`h-4 bg-slate-700 rounded ${i === 1 ? "w-3/4" : "w-full"}`}
        ></div>
      ))}
    </div>
  );
}
