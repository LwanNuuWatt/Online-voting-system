"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, CalendarDays, Settings, LogOut, Bell, Search, Home, History } from "lucide-react";
import { motion } from "framer-motion";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageSwitcher } from "@/components/language-switcher";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const sidebarLinks = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Events", href: "/dashboard/events", icon: CalendarDays },
  { name: "History", href: "/dashboard/history", icon: History },
  { name: "Settings", href: "/dashboard/settings", icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [adminUser, setAdminUser] = useState<{ email: string; initials: string } | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        const email = user.email || "admin@email.com";
        const parts = email.split("@")[0].split(".");
        const initials = parts.map((p: string) => p[0]?.toUpperCase() || "").join("").slice(0, 2);
        setAdminUser({ email, initials });
      }
    });
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-50 flex overflow-hidden selection:bg-indigo-500/30">
      {/* Sidebar */}
      <motion.aside
        initial={{ x: -300, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-64 flex-shrink-0 flex flex-col border-r border-slate-200 dark:border-slate-200 dark:border-slate-200 dark:border-white/10 bg-white/50 dark:bg-white/50 dark:bg-white/50 dark:bg-white/5 backdrop-blur-xl relative z-20"
      >
        <div className="p-6 flex items-center gap-3 border-b border-slate-200 dark:border-slate-200 dark:border-slate-200 dark:border-white/10">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center font-bold text-slate-900 dark:text-slate-900 dark:text-white shadow-lg shadow-indigo-500/20">
            V
          </div>
          <span className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-white/70">
            VotePulse
          </span>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {sidebarLinks.map((link) => {
            const isActive = pathname === link.href || pathname.startsWith(link.href + "/");
            const Icon = link.icon;
            
            return (
              <Link key={link.name} href={link.href} className="block relative">
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-slate-200/50 dark:bg-white/10 border border-slate-300 dark:border-slate-200 dark:border-slate-200 dark:border-white/10 rounded-xl"
                    initial={false}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <div className={`relative flex items-center gap-3 px-4 py-3 rounded-xl transition-colors z-10 ${
                  isActive ? "text-indigo-600 dark:text-slate-900 dark:text-slate-900 dark:text-white" : "text-slate-500 hover:text-slate-900 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-white/50 dark:bg-white/50 dark:bg-white/5"
                }`}>
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{link.name}</span>
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-200 dark:border-slate-200 dark:border-white/10 space-y-2">
          <Link href="/">
            <button className="flex items-center gap-3 px-4 py-3 w-full text-left text-slate-500 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 rounded-xl transition-colors">
              <Home className="w-5 h-5" />
              <span className="font-medium">Main Page</span>
            </button>
          </Link>
          <button className="flex items-center gap-3 px-4 py-3 w-full text-left text-slate-500 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl transition-colors">
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* Decorative background blobs */}
        <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-indigo-500/20 rounded-full blur-[120px] -translate-x-1/2 -translate-y-1/2 z-0 pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-purple-500/10 rounded-full blur-[150px] translate-x-1/3 translate-y-1/3 z-0 pointer-events-none" />

        {/* Top Header */}
        <header className="h-20 border-b border-slate-200 dark:border-slate-200 dark:border-slate-200 dark:border-white/10 bg-white/50 dark:bg-white/50 dark:bg-white/50 dark:bg-white/5 backdrop-blur-md flex items-center justify-between px-8 z-10 sticky top-0">
          <div className="flex items-center bg-slate-100 dark:bg-black/20 border border-slate-200 dark:border-slate-200 dark:border-slate-200 dark:border-white/10 rounded-full px-4 py-2 w-96 backdrop-blur-sm">
            <Search className="w-4 h-4 text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 mr-2" />
            <input 
              type="text" 
              placeholder="Search..." 
              className="bg-transparent border-none outline-none text-sm w-full text-slate-900 dark:text-slate-900 dark:text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400"
            />
          </div>
          
          <div className="flex items-center gap-4">
            <LanguageSwitcher />
            <ThemeToggle />
            <button className="relative p-2 text-slate-500 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-900 dark:text-slate-900 dark:text-white transition-colors rounded-full hover:bg-slate-200/50 dark:hover:bg-white/50 dark:bg-white/50 dark:bg-white/5">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white dark:border-slate-950"></span>
            </button>
              <div className="flex items-center gap-3 pl-4 border-l border-white/10">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-400 to-purple-600 flex items-center justify-center text-sm font-bold text-white border border-white/20 shadow-md">
                  {adminUser?.initials || "AD"}
                </div>
                <div className="hidden md:block">
                  <p className="text-sm font-medium text-slate-900 dark:text-white truncate max-w-[120px]">{adminUser?.email?.split("@")[0] || "Admin"}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Administrator</p>
                </div>
              </div>
          </div>
        </header>

        {/* Main scrollable area */}
        <main className="flex-1 overflow-y-auto p-8 z-10 custom-scrollbar">
          {children}
        </main>
      </div>
    </div>
  );
}
