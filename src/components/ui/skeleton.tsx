"use client";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export function Skeleton({
  className,
  ...props
}: import("framer-motion").HTMLMotionProps<"div">) {
  return (
    <motion.div
      initial={{ opacity: 0.5 }}
      animate={{ opacity: [0.5, 1, 0.5] }}
      transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
      className={cn("bg-white/5 rounded-md", className)}
      {...props}
    />
  );
}
