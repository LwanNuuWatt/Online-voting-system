"use client";

import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { Plus, Users, QrCode, Trophy } from "lucide-react";

export function HowItWorks() {
  const t = useTranslations("landing");

  const steps = [
    {
      icon: <Plus className="h-8 w-8 text-violet-600 dark:text-violet-400" />,
      title: t("howItWorks.step1.title") || "Create Event",
      description: t("howItWorks.step1.desc") || "Set up your election with a few clicks. Define rules and customization.",
      color: "violet",
    },
    {
      icon: <Users className="h-8 w-8 text-blue-600 dark:text-blue-400" />,
      title: t("howItWorks.step2.title") || "Add Candidates",
      description: t("howItWorks.step2.desc") || "Upload candidate profiles, photos, and use AI to craft their bios.",
      color: "blue",
    },
    {
      icon: <QrCode className="h-8 w-8 text-cyan-600 dark:text-cyan-400" />,
      title: t("howItWorks.step3.title") || "Share Access",
      description: t("howItWorks.step3.desc") || "Distribute one-time voting codes or QR codes to your audience.",
      color: "cyan",
    },
    {
      icon: <Trophy className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />,
      title: t("howItWorks.step4.title") || "Get Results",
      description: t("howItWorks.step4.desc") || "Watch live results and download comprehensive reports instantly.",
      color: "emerald",
    },
  ];

  return (
    <section id="how-it-works" className="py-24 bg-white dark:bg-[#13131a] relative border-y border-black/5 dark:border-white/5">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto mb-20">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-5xl font-bold mb-4 text-slate-900 dark:text-white"
          >
            {t("howItWorks.title") || "Simple from start to"}{" "}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 dark:from-blue-400 to-emerald-600 dark:to-emerald-400">
              {t("howItWorks.highlight") || "finish"}
            </span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-slate-600 dark:text-slate-400 text-lg"
          >
            {t("howItWorks.subtitle") || "Launch your voting event in minutes, not hours."}
          </motion.p>
        </div>

        <div className="relative">
          {/* Connecting Line (Desktop) */}
          <div className="hidden md:block absolute top-12 left-[10%] right-[10%] h-0.5 bg-gradient-to-r from-violet-500/20 via-blue-500/20 to-emerald-500/20 z-0">
            <motion.div 
              initial={{ scaleX: 0, transformOrigin: "left" }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.5, ease: "easeInOut" }}
              className="absolute inset-0 bg-gradient-to-r from-violet-500 via-blue-500 to-emerald-500 opacity-50"
            />
          </div>

          <div className="grid md:grid-cols-4 gap-8 md:gap-4 relative z-10">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
                className="flex flex-col items-center text-center group"
              >
                <div className={`w-24 h-24 rounded-2xl bg-slate-50 dark:bg-[#1a1a24] border border-black/10 dark:border-white/10 flex items-center justify-center mb-6 shadow-xl relative group-hover:scale-110 transition-transform duration-300 group-hover:border-${step.color}-500/50`}>
                  <div className={`absolute inset-0 bg-${step.color}-500/10 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity`}></div>
                  <div className="relative z-10">
                    {step.icon}
                  </div>
                  
                  {/* Step Number Badge */}
                  <div className={`absolute -top-3 -right-3 w-8 h-8 rounded-full bg-gradient-to-br from-${step.color}-500 to-${step.color}-700 text-white font-bold flex items-center justify-center border-2 border-white dark:border-[#13131a] shadow-lg`}>
                    {index + 1}
                  </div>
                </div>
                
                <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">{step.title}</h3>
                <p className="text-slate-600 dark:text-slate-400 text-sm px-2">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
