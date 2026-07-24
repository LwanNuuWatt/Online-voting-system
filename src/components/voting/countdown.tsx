"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function Countdown({ onComplete }: { onComplete: () => void }) {
  const [count, setCount] = useState(5);

  useEffect(() => {
    if (count > 0) {
      const timer = setTimeout(() => {
        setCount((prev) => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      // Small delay before completing to allow '1' to disappear
      const timer = setTimeout(() => {
        onComplete();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [count, onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm overflow-hidden">
      <AnimatePresence mode="wait">
        {count > 0 ? (
          <motion.div
            key={count}
            initial={{ opacity: 0, scale: 0.5, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 2, filter: "blur(10px)" }}
            transition={{
              duration: 0.8,
              ease: "easeInOut",
            }}
            className="text-[25vw] font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-white via-neutral-200 to-neutral-600 drop-shadow-[0_0_40px_rgba(255,255,255,0.3)]"
          >
            {count}
          </motion.div>
        ) : null}
      </AnimatePresence>
      
      {/* Background cinematic effects */}
      <motion.div 
        className="absolute inset-0 pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.2, 0.1, 0.3, 0] }}
        transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
      >
        <div className="absolute top-1/4 -left-1/4 w-[150%] h-[2px] bg-white/10 rotate-[-15deg] blur-[2px]" />
        <div className="absolute top-3/4 -left-1/4 w-[150%] h-[2px] bg-white/10 rotate-[15deg] blur-[2px]" />
      </motion.div>
    </div>
  );
}
