"use client";

import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, BarChart2, Users, ShieldCheck } from "lucide-react";

export function Hero() {
  const t = useTranslations("landing");

  const containerVariants: import("framer-motion").Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const itemVariants: import("framer-motion").Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: "easeOut" },
    },
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center pt-24 pb-16 overflow-hidden">
      {/* Background Gradients & Orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-violet-600/20 blur-[120px]" />
        <div className="absolute top-[20%] -right-[10%] w-[30%] h-[50%] rounded-full bg-cyan-600/20 blur-[120px]" />
        <div className="absolute -bottom-[10%] left-[20%] w-[50%] h-[30%] rounded-full bg-blue-600/20 blur-[120px]" />
        
        {/* Animated Orbs */}
        <motion.div
          animate={{
            y: [0, -20, 0],
            x: [0, 10, 0],
          }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/4 left-1/4 w-32 h-32 bg-violet-500/10 rounded-full blur-[30px]"
        />
      </div>

      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
          {/* Text Content */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="flex flex-col gap-6 text-center lg:text-left"
          >
            <motion.div variants={itemVariants}>
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-sm font-medium text-blue-600 dark:text-blue-400 mb-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                </span>
                {t("hero.badge") || "The New Standard in Voting"}
              </span>
            </motion.div>

            <motion.h1
              variants={itemVariants}
              className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.1]"
            >
              Secure. Smart.{" "}
              <span className="block mt-2 bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-blue-400 to-cyan-400">
                Instant.
              </span>
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto lg:mx-0"
            >
              {t("hero.subtitle") ||
                "Host flawless elections, polls, and competitions with military-grade security and a beautiful user experience."}
            </motion.p>

            <motion.div
              variants={itemVariants}
              className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start mt-4"
            >
              <Button size="lg" className="w-full sm:w-auto h-12 px-8 bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-600 hover:from-violet-500 hover:via-blue-500 hover:to-cyan-500 text-white border-0 shadow-[0_0_20px_rgba(59,130,246,0.4)] transition-all duration-300 hover:shadow-[0_0_30px_rgba(59,130,246,0.6)] group">
                {t("hero.createEvent") || "Create Event"}
                <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button size="lg" variant="secondary" className="w-full sm:w-auto h-12 px-8 bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/10 hover:bg-black/10 dark:hover:bg-white/10 text-slate-900 dark:text-white backdrop-blur-sm">
                {t("hero.seeDemo") || "See Demo"}
              </Button>
            </motion.div>

            {/* Stats */}
            <motion.div
              variants={itemVariants}
              className="grid grid-cols-3 gap-4 pt-8 mt-4 border-t border-black/10 dark:border-white/10"
            >
              <div className="flex flex-col gap-1">
                <span className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">10k+</span>
                <span className="text-xs md:text-sm text-slate-600 dark:text-slate-400">Votes Cast</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">500+</span>
                <span className="text-xs md:text-sm text-slate-600 dark:text-slate-400">Events Hosted</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">99.9%</span>
                <span className="text-xs md:text-sm text-slate-600 dark:text-slate-400">Uptime</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Visual/Mockup */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, rotateX: 10 }}
            animate={{ opacity: 1, scale: 1, rotateX: 0 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="relative lg:h-[600px] flex items-center justify-center perspective-1000"
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-violet-500/10 to-cyan-500/10 rounded-3xl transform rotate-3 scale-105 border border-black/5 dark:border-white/5 backdrop-blur-3xl"></div>
            
            <div className="relative w-full max-w-md bg-white dark:bg-[#13131a] rounded-2xl border border-black/10 dark:border-white/10 shadow-2xl overflow-hidden z-10 flex flex-col">
              <div className="flex items-center gap-2 p-4 border-b border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <div className="mx-auto text-xs text-slate-600 dark:text-slate-400 font-medium">Live Results: Best Singer 2026</div>
              </div>
              
              <div className="p-6 flex flex-col gap-6">
                {/* Mockup bars */}
                {[
                  { name: "Alex Chen", votes: "4,250", width: "85%", color: "bg-violet-500" },
                  { name: "Sarah Davis", votes: "3,100", width: "65%", color: "bg-blue-500" },
                  { name: "Mike Johnson", votes: "1,850", width: "45%", color: "bg-cyan-500" },
                ].map((candidate, i) => (
                  <motion.div
                    key={i}
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: "100%", opacity: 1 }}
                    transition={{ delay: 1 + i * 0.2, duration: 0.8 }}
                    className="flex flex-col gap-2"
                  >
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-900 dark:text-white font-medium">{candidate.name}</span>
                      <span className="text-slate-600 dark:text-slate-400">{candidate.votes}</span>
                    </div>
                    <div className="h-3 w-full bg-black/5 dark:bg-white/5 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: candidate.width }}
                        transition={{ delay: 1.5 + i * 0.2, duration: 1, ease: "easeOut" }}
                        className={`h-full rounded-full ${candidate.color} shadow-[0_0_10px_currentColor]`}
                      ></motion.div>
                    </div>
                  </motion.div>
                ))}

                <div className="mt-4 p-4 rounded-xl bg-gradient-to-r from-violet-500/10 to-blue-500/10 border border-violet-500/20 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="text-violet-600 dark:text-violet-400 h-5 w-5" />
                    <span className="text-sm text-slate-700 dark:text-slate-300">End-to-end encrypted</span>
                  </div>
                  <span className="text-xs bg-violet-500/20 text-violet-300 px-2 py-1 rounded-md">Live</span>
                </div>
              </div>
            </div>
            
            {/* Floating elements */}
            <motion.div
              animate={{ y: [0, -15, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -right-8 top-1/4 bg-slate-50 dark:bg-[#1a1a24] p-4 rounded-xl border border-black/10 dark:border-white/10 shadow-xl z-20 backdrop-blur-md hidden sm:block"
            >
              <BarChart2 className="h-6 w-6 text-blue-600 dark:text-blue-400 mb-2" />
              <div className="text-sm font-bold text-slate-900 dark:text-white">Real-time</div>
              <div className="text-xs text-slate-600 dark:text-slate-400">Updates instantly</div>
            </motion.div>

            <motion.div
              animate={{ y: [0, 15, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className="absolute -left-8 bottom-1/4 bg-slate-50 dark:bg-[#1a1a24] p-4 rounded-xl border border-black/10 dark:border-white/10 shadow-xl z-20 backdrop-blur-md hidden sm:block"
            >
              <Users className="h-6 w-6 text-cyan-600 dark:text-cyan-400 mb-2" />
              <div className="text-sm font-bold text-slate-900 dark:text-white">10k+ Capacity</div>
              <div className="text-xs text-slate-600 dark:text-slate-400">Concurrent voters</div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
