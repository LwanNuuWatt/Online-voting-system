"use client";

import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";

export function Cta() {
  const t = useTranslations("landing");

  return (
    <section className="py-24 relative overflow-hidden bg-slate-50 dark:bg-[#0a0a0f]">
      {/* Background Effects */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[80%] h-[80%] max-w-4xl bg-gradient-to-r from-violet-600/20 via-blue-600/20 to-cyan-600/20 blur-[100px] rounded-full" />
      </div>

      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto bg-gradient-to-br from-black/5 dark:from-white/5 to-transparent dark:to-white/0 border border-black/10 dark:border-white/10 rounded-3xl p-8 md:p-16 text-center backdrop-blur-sm overflow-hidden relative shadow-lg dark:shadow-none"
        >
          {/* Subtle noise texture overlay could go here via CSS class */}
          
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute -top-24 -right-24 w-48 h-48 bg-gradient-to-br from-violet-500/20 to-transparent rounded-full blur-2xl"
          />
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
            className="absolute -bottom-24 -left-24 w-48 h-48 bg-gradient-to-tr from-cyan-500/20 to-transparent rounded-full blur-2xl"
          />

          <div className="relative z-10">
            <div className="inline-flex items-center justify-center p-3 bg-black/5 dark:bg-white/5 rounded-2xl border border-black/10 dark:border-white/10 mb-6">
              <Sparkles className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-6 tracking-tight">
              {t("cta.title") || "Ready to transform your"} <br className="hidden md:block" />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 dark:from-violet-400 via-blue-600 dark:via-blue-400 to-cyan-600 dark:to-cyan-400">
                {t("cta.highlight") || "voting experience?"}
              </span>
            </h2>
            
            <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto mb-10">
              {t("cta.subtitle") || "Join thousands of organizers who trust VotePulse for their events. Create your first election for free in less than 5 minutes."}
            </p>
            
            <Button size="lg" className="h-14 px-8 text-lg bg-slate-900 dark:bg-white text-white dark:text-[#0a0a0f] hover:bg-slate-800 dark:hover:bg-slate-200 border-0 shadow-xl dark:shadow-[0_0_30px_rgba(255,255,255,0.2)] transition-all duration-300 hover:shadow-2xl dark:hover:shadow-[0_0_40px_rgba(255,255,255,0.4)] hover:scale-105 group rounded-full font-semibold">
              {t("cta.button") || "Get Started Free"}
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Button>
            
            <p className="mt-6 text-sm text-slate-500">
              {t("cta.footerText") || "No credit card required • Cancel anytime • Free tier available"}
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
