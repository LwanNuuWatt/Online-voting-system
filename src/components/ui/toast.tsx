"use client";
import * as React from "react";
import { motion } from "framer-motion";
import { CheckCircle, AlertCircle, Info, XCircle, X } from "lucide-react";

type ToastType = "success" | "error" | "warning" | "info";

interface ToastProps {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
  onClose: (id: string) => void;
}

const icons = {
  success: <CheckCircle className="w-5 h-5 text-emerald-500" />,
  error: <XCircle className="w-5 h-5 text-red-500" />,
  warning: <AlertCircle className="w-5 h-5 text-amber-500" />,
  info: <Info className="w-5 h-5 text-blue-500" />
};

export function Toast({ id, type, title, description, onClose }: ToastProps) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 50, scale: 0.3 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.2 } }}
      className="glass p-4 rounded-xl shadow-lg flex items-start gap-3 w-80 relative overflow-hidden"
    >
      <div className="shrink-0 mt-0.5">{icons[type]}</div>
      <div className="flex-1 pr-6">
        <h4 className="text-sm font-medium text-white">{title}</h4>
        {description && <p className="text-sm text-slate-400 mt-1">{description}</p>}
      </div>
      <button
        onClick={() => onClose(id)}
        className="absolute right-2 top-2 p-1.5 text-white/40 hover:text-white hover:bg-white/10 rounded-md transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </motion.div>
  );
}
