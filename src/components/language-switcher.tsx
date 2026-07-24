"use client";

import { useLocale } from 'next-intl';
import { useRouter, usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Languages } from 'lucide-react';

export function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const toggleLanguage = () => {
    // If we are using standard next-intl routing (e.g. /[locale]/dashboard)
    // we would swap the locale prefix. For now, since we haven't structured
    // the whole app inside [locale] directories, we'll assume a cookie-based approach
    // or just toggle it. Actually, next-intl usually requires the URL to change.
    // Let's implement a cookie setting and hard reload if URL routing isn't set up,
    // or just change document.cookie.
    
    const newLocale = locale === 'en' ? 'my' : 'en';
    document.cookie = `locale=${newLocale}; path=/; max-age=31536000`;
    window.location.reload();
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggleLanguage}
      className="flex items-center gap-2 text-slate-400 hover:text-white rounded-full hover:bg-white/5"
    >
      <Languages className="w-4 h-4" />
      <span className="text-xs font-medium uppercase">{locale}</span>
    </Button>
  );
}
