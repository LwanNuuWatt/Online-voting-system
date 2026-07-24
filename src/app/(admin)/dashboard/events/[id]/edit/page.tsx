"use client";

import { motion } from "framer-motion";
import { ArrowLeft, CheckCircle2, Save } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { updateEvent, getEventById } from "@/app/actions/events";

export default function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const [eventData, setEventData] = useState<any>(null);

  useEffect(() => {
    const fetchEvent = async () => {
      const { data, error } = await getEventById(resolvedParams.id);
      if (error) {
        setError(error);
      } else {
        setEventData(data);
      }
      setFetching(false);
    };
    fetchEvent();
  }, [resolvedParams.id]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const { data, error: submitError } = await updateEvent(resolvedParams.id, formData);

    if (submitError) {
      setError(submitError);
      setLoading(false);
    } else {
      router.push(`/dashboard/events/${resolvedParams.id}`);
    }
  };

  if (fetching) return <div className="p-8 text-slate-500 dark:text-slate-400">Loading...</div>;

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-12">
      <div>
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <Link href={`/dashboard/events/${resolvedParams.id}`} className="inline-flex items-center text-sm text-slate-500 dark:text-slate-400 hover:text-indigo-400 transition-colors mb-4">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Event Details
          </Link>
        </motion.div>
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white"
        >
          Edit Event
        </motion.h1>
      </div>

      <motion.form 
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white/50 dark:bg-white/5 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-3xl p-6 sm:p-10 shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none translate-x-1/2 -translate-y-1/2" />
        
        <div className="space-y-8 relative z-10">
          {error && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-8">
            <div className="space-y-3">
              <label className="block text-sm font-medium text-slate-600 dark:text-slate-300">Event Title</label>
              <Input 
                name="title"
                defaultValue={eventData?.title || ""}
                required
                placeholder="e.g. Student Council Election 2024" 
                className="bg-black/20 border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-500 h-12 rounded-xl focus-visible:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
            <div className="space-y-3">
              <label className="block text-sm font-medium text-slate-600 dark:text-slate-300">Start Date</label>
              <Input 
                name="startDate"
                type="datetime-local"
                defaultValue={eventData?.start_date ? new Date(eventData.start_date).toISOString().slice(0, 16) : ""}
                required
                className="bg-black/20 border-slate-200 dark:border-white/10 text-slate-900 dark:text-white h-12 rounded-xl focus-visible:ring-indigo-500 block w-full pl-4"
              />
            </div>
            <div className="space-y-3">
              <label className="block text-sm font-medium text-slate-600 dark:text-slate-300">End Date</label>
              <Input 
                name="endDate"
                type="datetime-local"
                defaultValue={eventData?.end_date ? new Date(eventData.end_date).toISOString().slice(0, 16) : ""}
                required
                className="bg-black/20 border-slate-200 dark:border-white/10 text-slate-900 dark:text-white h-12 rounded-xl focus-visible:ring-indigo-500 block w-full pl-4"
              />
            </div>
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-600 dark:text-slate-300">Description</label>
            <textarea 
              name="description"
              defaultValue={eventData?.description || ""}
              rows={4}
              placeholder="Describe the purpose of this event..."
              className="w-full bg-black/20 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white rounded-xl p-4 outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none placeholder-slate-500"
            />
          </div>

          <div className="pt-6 border-t border-slate-200 dark:border-white/10 flex justify-end gap-4">
            <Link href={`/dashboard/events/${resolvedParams.id}`}>
              <Button type="button" variant="ghost" className="text-slate-900 dark:text-white hover:bg-white/50 dark:bg-white/5 h-12 px-6 rounded-xl">
                Cancel
              </Button>
            </Link>
            <Button 
              type="submit" 
              disabled={loading}
              className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-slate-900 dark:text-white h-12 px-8 rounded-xl shadow-lg shadow-indigo-500/25 border-none flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              {loading ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </div>
      </motion.form>
    </div>
  );
}
