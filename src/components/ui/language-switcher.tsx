"use client";
import * as React from "react";
import { motion } from "framer-motion";
import { Languages } from "lucide-react";
import { useLocale } from "next-intl";

export function LanguageSwitcher() {
  const locale = useLocale();
  const [isPending, startTransition] = React.useTransition();

  const toggleLanguage = () => {
    const nextLocale = locale === 'en' ? 'my' : 'en';
    startTransition(() => {
      document.cookie = `locale=${nextLocale}; path=/; max-age=31536000`;
      window.location.reload();
    });
  };

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={toggleLanguage}
      disabled={isPending}
      className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white transition-colors"
    >
      <Languages className="w-4 h-4 text-blue-400" />
      <span className="text-sm font-medium">
        {locale === 'en' ? 'မြန်မာ' : 'English'}
      </span>
    </motion.button>
  );
}
