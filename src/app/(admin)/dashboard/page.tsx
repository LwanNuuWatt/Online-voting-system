"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CalendarCheck, Vote, Key, TrendingUp, Play, Clock, XCircle, BarChart3, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getDashboardStats } from "@/app/actions/events";
import Link from "next/link";

const STATUS_BADGES: Record<string, string> = {
  draft: "bg-slate-500/20 text-slate-400 border-slate-500/30",
  live: "bg-green-500/20 text-green-400 border-green-500/30",
  paused: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  closed: "bg-rose-500/20 text-rose-400 border-rose-500/30",
};

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardStats().then(({ data }) => {
      if (data) setStats(data);
      setLoading(false);
    });
  }, []);

  const statCards = stats ? [
    { name: "Total Events",  value: stats.totalEvents,  icon: CalendarCheck, color: "text-indigo-400", bg: "bg-indigo-500/10" },
    { name: "Total Votes",   value: stats.totalVotes,   icon: Vote,          color: "text-purple-400", bg: "bg-purple-500/10" },
    { name: "Codes Issued",  value: stats.totalCodes,   icon: Key,           color: "text-blue-400",   bg: "bg-blue-500/10" },
    { name: "Turnout",       value: `${stats.turnoutPct}%`, icon: TrendingUp, color: "text-green-400", bg: "bg-green-500/10" },
  ] : [];

  return (
    <div className="space-y-8">
      <div>
        <motion.h1 initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-bold tracking-tight text-white">Overview</motion.h1>
        <motion.p initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="text-slate-400 mt-1">Welcome back to your VotePulse dashboard.</motion.p>
      </div>

      {/* Stats grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-32 rounded-2xl bg-white/5 border border-white/10 animate-pulse" />
            ))
          : statCards.map((stat, i) => {
              const Icon = stat.icon;
              return (
                <motion.div key={stat.name} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
                  <Card className="bg-white/5 border-white/10 backdrop-blur-md overflow-hidden relative group hover:bg-white/8 transition-colors">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/3 to-transparent pointer-events-none" />
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium text-slate-400">{stat.name}</CardTitle>
                      <div className={`p-2 ${stat.bg} rounded-lg`}>
                        <Icon className={`h-4 w-4 ${stat.color}`} />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-black text-white">{stat.value}</div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })
        }
      </div>

      {/* Recent Events */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <Card className="bg-white/5 border-white/10 backdrop-blur-md">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-indigo-400" /> Recent Events
            </CardTitle>
            <Link href="/dashboard/events" className="text-sm text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-14 rounded-xl bg-white/5 animate-pulse" />
                ))}
              </div>
            ) : stats?.recentEvents?.length === 0 ? (
              <div className="text-center py-10 text-white/30">
                <CalendarCheck className="h-10 w-10 mx-auto mb-2 opacity-30" />
                <p>No events yet. Create your first event!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {stats?.recentEvents?.map((event: any, i: number) => {
                  const badgeClass = STATUS_BADGES[event.voting_status || "draft"] || STATUS_BADGES.draft;
                  return (
                    <Link key={event.id} href={`/dashboard/events/${event.id}`}>
                      <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors group cursor-pointer">
                        <div>
                          <p className="font-semibold text-white group-hover:text-indigo-300 transition-colors">{event.title}</p>
                          <p className="text-xs text-white/40 mt-0.5">{new Date(event.created_at).toLocaleDateString()}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize ${badgeClass}`}>
                            {event.voting_status || "draft"}
                          </span>
                          <ArrowRight className="h-4 w-4 text-white/30 group-hover:text-white transition-colors" />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
