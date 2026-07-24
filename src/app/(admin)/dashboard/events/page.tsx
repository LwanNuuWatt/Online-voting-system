"use client";

import { motion } from "framer-motion";
import { Plus, Search, Filter, MoreHorizontal, Calendar, Users, Edit, Trash2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useEffect, useState, useMemo } from "react";
import { getEvents, deleteEvent } from "@/app/actions/events";


export default function EventsPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    setLoading(true);
    const { data, error } = await getEvents();
    if (data) {
      setEvents(data);
    }
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this event?")) {
      await deleteEvent(id);
      fetchEvents();
    }
  };

  const filteredEvents = useMemo(() => {
    return events.filter(event => {
      const matchesSearch = event.title.toLowerCase().includes(searchQuery.toLowerCase());
      
      let eventStatus = "Upcoming";
      const now = new Date();
      const startDate = new Date(event.start_date);
      const endDate = new Date(event.end_date);
      
      if (now > endDate) eventStatus = "Completed";
      else if (now >= startDate && now <= endDate) eventStatus = "Active";

      const matchesStatus = statusFilter ? eventStatus === statusFilter : true;
      return matchesSearch && matchesStatus;
    });
  }, [events, searchQuery, statusFilter]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-900 dark:text-white"
          >
            Events
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-slate-500 dark:text-slate-500 dark:text-slate-400 mt-1"
          >
            Manage your voting events and elections.
          </motion.p>
        </div>
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Link href="/dashboard/events/new">
            <Button className="bg-indigo-600 hover:bg-indigo-700 text-slate-900 dark:text-slate-900 dark:text-white shadow-lg shadow-indigo-500/25 border-none">
              <Plus className="w-4 h-4 mr-2" />
              Create Event
            </Button>
          </Link>
        </motion.div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white/50 dark:bg-white/50 dark:bg-white/5 backdrop-blur-md border border-slate-200 dark:border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-xl"
      >
        <div className="p-4 border-b border-slate-200 dark:border-slate-200 dark:border-white/10 flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-slate-500 dark:text-slate-400" />
            <Input 
              type="text" 
              placeholder="Search events..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-black/20 border-slate-200 dark:border-slate-200 dark:border-white/10 text-slate-900 dark:text-slate-900 dark:text-white placeholder-slate-400 focus-visible:ring-indigo-500/50"
            />
          </div>
          <select
            value={statusFilter || ""}
            onChange={(e) => setStatusFilter(e.target.value || null)}
            className="w-full sm:w-auto bg-black/20 border border-slate-200 dark:border-slate-200 dark:border-white/10 text-slate-900 dark:text-slate-900 dark:text-white hover:bg-white/10 rounded-md px-3 py-2 text-sm focus-visible:ring-indigo-500/50 outline-none"
          >
            <option value="" className="bg-slate-900">All Status</option>
            <option value="Active" className="bg-slate-900">Active</option>
            <option value="Upcoming" className="bg-slate-900">Upcoming</option>
            <option value="Completed" className="bg-slate-900">Completed</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 text-sm font-medium text-slate-500 dark:text-slate-500 dark:text-slate-400 bg-white/50 dark:bg-white/50 dark:bg-white/5">
                <th className="p-4 py-3">Event Title</th>
                <th className="p-4 py-3">Duration</th>
                <th className="p-4 py-3">Status</th>
                <th className="p-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={4} className="p-4 text-center text-slate-500 dark:text-slate-500 dark:text-slate-400">Loading events...</td>
                </tr>
              ) : filteredEvents.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-4 text-center text-slate-500 dark:text-slate-500 dark:text-slate-400">No events found.</td>
                </tr>
              ) : (
                filteredEvents.map((event, index) => {
                  let status = "Upcoming";
                  const now = new Date();
                  const startDate = new Date(event.start_date);
                  const endDate = new Date(event.end_date);
                  if (now > endDate) status = "Completed";
                  else if (now >= startDate && now <= endDate) status = "Active";
                  console.log("MAPPED EVENT:", event);

                  return (
                    <motion.tr 
                      key={event.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 + index * 0.05 }}
                      className="hover:bg-white/50 dark:bg-white/50 dark:bg-white/5 transition-colors group cursor-pointer"
                    >
                      <td className="p-4" onClick={() => window.location.href = `/dashboard/events/${event.id}`}>
                        <div className="font-medium text-slate-900 dark:text-slate-900 dark:text-white hover:underline">{event.title}</div>
                      </td>
                      <td className="p-4 text-slate-600 dark:text-slate-600 dark:text-slate-300 flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-slate-500" />
                        {new Date(event.start_date).toLocaleDateString()} - {new Date(event.end_date).toLocaleDateString()}
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${
                          status === 'Active' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                          status === 'Completed' ? 'bg-slate-500/10 text-slate-500 dark:text-slate-500 dark:text-slate-400 border-slate-500/20' :
                          'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                        }`}>
                          {status}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          <Link href={`/dashboard/events/${event.id}/edit`}>
                            <Button variant="ghost" size="sm" className="text-slate-500 dark:text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:text-slate-900 dark:text-white hover:bg-white/10 h-8 w-8 !p-0">
                              <Edit className="w-4 h-4" />
                            </Button>
                          </Link>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={(e) => { e.stopPropagation(); handleDelete(event.id); }}
                            className="text-slate-500 dark:text-slate-500 dark:text-slate-400 hover:text-red-400 hover:bg-red-400/10 h-8 w-8 !p-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
