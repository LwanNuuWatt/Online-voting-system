"use client";

import { motion } from "framer-motion";
import { CheckCircle, Home } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function SuccessPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="min-h-screen bg-indigo-600 flex flex-col items-center justify-center px-4 relative overflow-hidden">
      {mounted && (
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          className="absolute inset-0 pointer-events-none"
        >
          {[...Array(25)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ 
                y: -50, 
                x: Math.random() * window.innerWidth,
                scale: Math.random() * 0.5 + 0.5,
                opacity: 0
              }}
              animate={{ 
                y: window.innerHeight + 50,
                opacity: [0, 1, 1, 0],
                rotate: Math.random() * 360
              }}
              transition={{ 
                duration: Math.random() * 3 + 2, 
                repeat: Infinity, 
                delay: Math.random() * 3,
                ease: "linear"
              }}
              className="absolute w-3 h-3 bg-white/20 rounded-full"
            />
          ))}
        </motion.div>
      )}

      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", bounce: 0.5, duration: 0.8 }}
        className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl relative z-10"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", bounce: 0.5 }}
          className="w-24 h-24 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6"
        >
          <CheckCircle className="w-12 h-12" />
        </motion.div>
        
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Thank You!</h1>
        <p className="text-gray-500 mb-8">
          Your vote has been successfully recorded. Results will be announced shortly.
        </p>

        <Link href="/">
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full bg-gray-100 hover:bg-gray-200 text-gray-900 rounded-xl py-4 font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Home className="w-5 h-5" />
            Back to Home
          </motion.div>
        </Link>
      </motion.div>
    </div>
  );
}
