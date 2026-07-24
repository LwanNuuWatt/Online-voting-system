"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, label, id, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id || generatedId;

    return (
      <div className="relative group w-full">
        <input
          type={type}
          id={inputId}
          className={cn(
            "peer w-full h-14 bg-[#13131a]/50 border border-white/5 rounded-xl px-4 pt-4 pb-1 text-white placeholder-transparent focus:outline-none focus:border-blue-500/50 focus:bg-[#13131a] transition-all",
            className
          )}
          placeholder={label || "Placeholder"}
          ref={ref}
          {...props}
        />
        {label && (
          <label
            htmlFor={inputId}
            className="absolute left-4 top-2 text-xs text-slate-400 transition-all peer-placeholder-shown:text-base peer-placeholder-shown:top-4 peer-focus:top-2 peer-focus:text-xs peer-focus:text-blue-400 cursor-text"
          >
            {label}
          </label>
        )}
      </div>
    );
  }
);
Input.displayName = "Input";
