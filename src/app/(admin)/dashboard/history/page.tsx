"use client";

import { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import { getEvents } from "@/app/actions/events";
import { History, Calendar, Trophy, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export default function HistoryPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    setLoading(true);
    const { data } = await getEvents();
    if (data) {
      setEvents(data);
    }
    setLoading(false);
  };

  const completedEvents = useMemo(() => {
    return events.filter(event => {
      return event.voting_status === 'closed' || event.voting_status === 'completed';
    });
  }, [events]);

  return (
    <div className="space-y-8">
      <div>
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-900 dark:text-white flex items-center gap-3"
        >
          <History className="w-8 h-8 text-indigo-400" />
          Event History
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-slate-500 dark:text-slate-500 dark:text-slate-400 mt-2"
        >
          Review analytics and results of past voting events.
        </motion.p>
      </div>

      {loading ? (
        <div className="text-slate-500 dark:text-slate-500 dark:text-slate-400">Loading history...</div>
      ) : completedEvents.length === 0 ? (
        <Card className="bg-white/50 dark:bg-white/50 dark:bg-white/5 border-slate-200 dark:border-slate-200 dark:border-white/10 backdrop-blur-md">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Trophy className="w-16 h-16 text-white/20 mb-4" />
            <p className="text-lg text-white/60">No completed events found yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {completedEvents.map((event, index) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + index * 0.05 }}
            >
              <Link href={`/dashboard/history/${event.id}`}>
                <Card className="bg-white/50 dark:bg-white/50 dark:bg-white/5 border-slate-200 dark:border-slate-200 dark:border-white/10 backdrop-blur-md hover:bg-white/10 transition-colors cursor-pointer group">
                  <CardContent className="flex items-center justify-between p-6">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-slate-900 dark:text-white group-hover:text-indigo-400 transition-colors">
                        {event.title}
                      </h3>
                      <div className="flex items-center gap-2 mt-2 text-sm text-slate-500 dark:text-slate-500 dark:text-slate-400">
                        <Calendar className="w-4 h-4" />
                        {new Date(event.start_date).toLocaleDateString()} - {new Date(event.end_date).toLocaleDateString()}
                      </div>
                    </div>
                    <ChevronRight className="w-6 h-6 text-white/30 group-hover:text-slate-900 dark:text-slate-900 dark:text-white transition-colors" />
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
