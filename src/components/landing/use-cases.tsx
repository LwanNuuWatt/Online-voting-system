"use client";

import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { GraduationCap, Building2, Mic2, PieChart } from "lucide-react";

export function UseCases() {
  const t = useTranslations("landing");

  const cases = [
    {
      icon: <GraduationCap className="h-10 w-10 text-pink-600 dark:text-pink-400" />,
      title: t("useCases.school.title") || "School Events",
      tags: [t("useCases.school.tag1") || "Fresher Welcome", t("useCases.school.tag2") || "Student Council", t("useCases.school.tag3") || "Prom King/Queen"],
      gradient: "from-pink-500/20 to-rose-500/5",
    },
    {
      icon: <Building2 className="h-10 w-10 text-blue-600 dark:text-blue-400" />,
      title: t("useCases.corporate.title") || "Corporate",
      tags: [t("useCases.corporate.tag1") || "Employee of the Month", t("useCases.corporate.tag2") || "Team Building", t("useCases.corporate.tag3") || "Board Elections"],
      gradient: "from-blue-500/20 to-cyan-500/5",
    },
    {
      icon: <Mic2 className="h-10 w-10 text-violet-600 dark:text-violet-400" />,
      title: t("useCases.competitions.title") || "Competitions",
      tags: [t("useCases.competitions.tag1") || "Talent Shows", t("useCases.competitions.tag2") || "Singing Contests", t("useCases.competitions.tag3") || "Art Exhibitions"],
      gradient: "from-violet-500/20 to-purple-500/5",
    },
    {
      icon: <PieChart className="h-10 w-10 text-amber-600 dark:text-amber-400" />,
      title: t("useCases.communities.title") || "Communities",
      tags: [t("useCases.communities.tag1") || "Local Polls", t("useCases.communities.tag2") || "Club Decisions", t("useCases.communities.tag3") || "Feedback Surveys"],
      gradient: "from-amber-500/20 to-orange-500/5",
    },
  ];

  return (
    <section id="use-cases" className="py-24 bg-slate-50 dark:bg-[#0a0a0f] relative">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div className="max-w-2xl">
            <motion.h2 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="text-3xl md:text-5xl font-bold mb-4 text-slate-900 dark:text-white"
            >
              {t("useCases.title") || "Built for"} <span className="bg-clip-text text-transparent bg-gradient-to-r from-rose-600 dark:from-rose-400 to-orange-600 dark:to-orange-400">{t("useCases.highlight") || "every occasion"}</span>
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-slate-600 dark:text-slate-400 text-lg"
            >
              {t("useCases.subtitle") || "Versatile enough to handle everything from intimate team decisions to massive campus-wide elections."}
            </motion.p>
          </div>
        </div>

        {/* Horizontal Scroll on Mobile, Grid on Desktop */}
        <div className="flex overflow-x-auto md:grid md:grid-cols-2 lg:grid-cols-4 gap-6 pb-8 md:pb-0 snap-x snap-mandatory hide-scrollbar">
          {cases.map((useCase, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="min-w-[280px] md:min-w-0 snap-center shrink-0 flex flex-col p-8 rounded-3xl bg-white dark:bg-[#13131a] border border-black/5 dark:border-white/5 hover:border-black/20 dark:hover:border-white/20 transition-all group overflow-hidden relative shadow-sm dark:shadow-none"
            >
              <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl ${useCase.gradient} rounded-bl-full opacity-50 group-hover:scale-110 transition-transform duration-500`}></div>
              
              <div className="mb-6 relative z-10">
                {useCase.icon}
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-4 relative z-10">{useCase.title}</h3>
              
              <div className="flex flex-col gap-2 relative z-10 mt-auto">
                {useCase.tags.map((tag, i) => (
                  <div key={i} className="flex items-center gap-2 text-slate-600 dark:text-slate-300 text-sm">
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-600 group-hover:bg-current transition-colors"></div>
                    {tag}
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
