import React from "react";
import { cn } from "@/lib/utils";

interface CivicLogoProps {
  className?: string;
  showText?: boolean;
  size?: "sm" | "md" | "lg";
  variant?: "dark" | "light";
}

export function CivicLogo({
  className,
  showText = true,
  size = "md",
  variant = "dark",
}: CivicLogoProps) {
  const iconSizes = {
    sm: "h-7 w-7",
    md: "h-8 w-8",
    lg: "h-10 w-10",
  };

  const textSizes = {
    sm: "text-base",
    md: "text-lg",
    lg: "text-xl",
  };

  return (
    <div className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={cn(iconSizes[size], "shrink-0")}
        aria-hidden="true"
      >
        {/* Outer Location Pin / Shield */}
        <path
          d="M20 3C12.268 3 6 9.268 6 17C6 26.25 20 37 20 37C20 37 34 26.25 34 17C34 9.268 27.732 3 20 3Z"
          fill={variant === "light" ? "#FFFFFF" : "#173B57"}
        />
        {/* Inner Civic Grid / Node */}
        <circle
          cx="20"
          cy="16.5"
          r="8.5"
          fill={variant === "light" ? "#173B57" : "#0D9488"}
        />
        {/* Verification Checkmark */}
        <path
          d="M16 16.5L18.8 19.3L24.5 13.5"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {showText && (
        <div className="flex flex-col leading-none">
          <span
            className={cn(
              "font-semibold tracking-tight",
              textSizes[size],
              variant === "light" ? "text-white" : "text-[#102A43]"
            )}
          >
            CivicTrace <span className="text-[#0D9488]">AI</span>
          </span>
        </div>
      )}
    </div>
  );
}
