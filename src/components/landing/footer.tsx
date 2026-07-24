import Link from "next/link";
import { Hexagon, Globe, Mail, MessageCircle, Heart } from "lucide-react";
import { useTranslations } from "next-intl";

export function Footer() {
  const t = useTranslations("landing");

  return (
    <footer className="bg-white dark:bg-[#0a0a0f] border-t border-black/10 dark:border-white/10 pt-16 pb-8">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="col-span-1 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <Hexagon className="h-6 w-6 text-blue-500 fill-blue-500/20" />
              <span className="text-xl font-bold text-slate-900 dark:text-white">VotePulse</span>
            </Link>
            <p className="text-slate-600 dark:text-slate-400 text-sm mb-6 max-w-xs">
              {t("footer.desc") || "Secure, smart, and beautiful voting platform for events of all sizes."}
            </p>
            <div className="flex gap-4">
              <Link href="#" className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors">
                <Globe className="h-5 w-5" />
              </Link>
              <Link href="#" className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors">
                <MessageCircle className="h-5 w-5" />
              </Link>
              <Link href="#" className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors">
                <Mail className="h-5 w-5" />
              </Link>
            </div>
          </div>

          <div>
            <h4 className="text-slate-900 dark:text-white font-semibold mb-4">{t("footer.product") || "Product"}</h4>
            <ul className="space-y-3">
              <li><Link href="#features" className="text-sm text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors">{t("nav.features") || "Features"}</Link></li>
              <li><Link href="#how-it-works" className="text-sm text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors">{t("nav.howItWorks") || "How it Works"}</Link></li>
              <li><Link href="#use-cases" className="text-sm text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors">{t("nav.useCases") || "Use Cases"}</Link></li>
              <li><Link href="#" className="text-sm text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors">{t("footer.pricing") || "Pricing"}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-slate-900 dark:text-white font-semibold mb-4">{t("footer.resources") || "Resources"}</h4>
            <ul className="space-y-3">
              <li><Link href="#" className="text-sm text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors">{t("footer.helpCenter") || "Help Center"}</Link></li>
              <li><Link href="#" className="text-sm text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors">{t("footer.apiDoc") || "API Documentation"}</Link></li>
              <li><Link href="#" className="text-sm text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors">{t("footer.blog") || "Blog"}</Link></li>
              <li><Link href="#" className="text-sm text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors">{t("footer.security") || "Security"}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-slate-900 dark:text-white font-semibold mb-4">{t("footer.legal") || "Legal"}</h4>
            <ul className="space-y-3">
              <li><Link href="#" className="text-sm text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors">{t("footer.privacy") || "Privacy Policy"}</Link></li>
              <li><Link href="#" className="text-sm text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors">{t("footer.terms") || "Terms of Service"}</Link></li>
              <li><Link href="#" className="text-sm text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors">{t("footer.cookie") || "Cookie Policy"}</Link></li>
              <li><Link href="#" className="text-sm text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors">{t("footer.contact") || "Contact Us"}</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-black/10 dark:border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-slate-500 text-sm">
            {t("footer.copyright") || "© 2026 VotePulse. All rights reserved."}
          </p>
          <p className="text-slate-500 text-sm flex items-center gap-1">
            {t("footer.builtWith") || "Built with"} <Heart className="h-4 w-4 text-red-500 fill-red-500" /> {t("footer.inMyanmar") || "in Myanmar"}
          </p>
        </div>
      </div>
    </footer>
  );
}
