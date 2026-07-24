"use client";

import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { Lock, Zap, Bot, Smartphone, Globe, Palette } from "lucide-react";

export function Features() {
  const t = useTranslations("landing");

  const features = [
    {
      icon: <Lock className="h-6 w-6 text-violet-400" />,
      title: t("features.secure.title") || "Secure One-Time Codes",
      description: t("features.secure.desc") || "Generate unique, single-use codes to ensure one person, one vote. Zero fraud.",
      gradient: "from-violet-500/20 to-transparent border-violet-500/20",
    },
    {
      icon: <Zap className="h-6 w-6 text-blue-400" />,
      title: t("features.realtime.title") || "Real-time Results",
      description: t("features.realtime.desc") || "Watch the leaderboard update instantly as votes come in. No more waiting.",
      gradient: "from-blue-500/20 to-transparent border-blue-500/20",
    },
    {
      icon: <Bot className="h-6 w-6 text-cyan-400" />,
      title: t("features.ai.title") || "AI-Powered Assistant",
      description: t("features.ai.desc") || "Generate event descriptions, candidate bios, and promotional copy with AI.",
      gradient: "from-cyan-500/20 to-transparent border-cyan-500/20",
    },
    {
      icon: <Smartphone className="h-6 w-6 text-emerald-400" />,
      title: t("features.noapp.title") || "No App Download",
      description: t("features.noapp.desc") || "Voters simply scan a QR code or click a link to vote instantly from any browser.",
      gradient: "from-emerald-500/20 to-transparent border-emerald-500/20",
    },
    {
      icon: <Globe className="h-6 w-6 text-amber-400" />,
      title: t("features.bilingual.title") || "Bilingual Support",
      description: t("features.bilingual.desc") || "Seamlessly switch between English and Myanmar languages for maximum reach.",
      gradient: "from-amber-500/20 to-transparent border-amber-500/20",
    },
    {
      icon: <Palette className="h-6 w-6 text-pink-400" />,
      title: t("features.custom.title") || "Customizable Events",
      description: t("features.custom.desc") || "Match your brand with custom colors, logos, and layouts for a premium feel.",
      gradient: "from-pink-500/20 to-transparent border-pink-500/20",
    },
  ];

  return (
    <section id="features" className="py-24 relative z-10 bg-slate-50 dark:bg-[#0a0a0f]">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-5xl font-bold mb-4 text-slate-900 dark:text-white"
          >
            {t("features.title") || "Everything you need for"}{" "}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 dark:from-violet-400 to-cyan-600 dark:to-cyan-400">
              {t("features.highlight") || "perfect elections"}
            </span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-slate-600 dark:text-slate-400 text-lg"
          >
            {t("features.subtitle") || "Powerful tools wrapped in an intuitive interface. We handle the complexity so you can focus on your event."}
          </motion.p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
              className={`relative group p-6 rounded-2xl bg-white dark:bg-[#13131a] border border-black/5 dark:border-white/5 hover:border-black/20 dark:hover:border-white/20 transition-all duration-300 overflow-hidden shadow-sm dark:shadow-none`}
            >
              {/* Hover Gradient Background */}
              <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-500`}></div>
              
              <div className="relative z-10">
                <div className="w-12 h-12 rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-3 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-slate-900 dark:group-hover:from-white group-hover:to-slate-600 dark:group-hover:to-slate-300 transition-all">
                  {feature.title}
                </h3>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
