import React from "react";
import { Snowflake } from "lucide-react";
import { clsx } from "clsx";

interface LoadingSpinnerProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  label?: string;
  fullScreen?: boolean;
}

export function LoadingSpinner({ className, size = "md", label, fullScreen = false }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: "w-4 h-4 border-2",
    md: "w-6 h-6 border-2",
    lg: "w-10 h-10 border-2",
    xl: "w-16 h-16 border-[3px]",
  };

  const iconClasses = {
    sm: "w-3 h-3",
    md: "w-4 h-4",
    lg: "w-6 h-6",
    xl: "w-8 h-8",
  };

  const content = (
    <div className={clsx("flex flex-col items-center justify-center space-y-5", className)}>
      <div className="relative flex items-center justify-center">
        {/* Outer glowing champagne-gold ring */}
        <div className={clsx("absolute rounded-full border-transparent border-t-amber-200 border-r-amber-300/35 animate-spin shadow-[0_0_18px_rgba(253,230,138,0.45)]", sizeClasses[size])} />
        {/* Inner counter-spinning ruby ring */}
        <div className={clsx("absolute rounded-full border-transparent border-b-red-400/80 border-l-red-500/25 animate-[spin_2s_reverse_infinite]", sizeClasses[size], "scale-[0.82]")} />
        {/* Center festive snowflake */}
        <Snowflake className={clsx("text-amber-100 animate-pulse drop-shadow-[0_0_10px_rgba(253,230,138,0.85)]", iconClasses[size])} />
      </div>
      {label && (
        <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#c5a880]/80 animate-pulse mt-4">
          {label}
        </span>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
        {content}
      </div>
    );
  }

  return content;
}
