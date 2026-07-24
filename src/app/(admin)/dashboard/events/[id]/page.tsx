"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Settings, Users, Key, Calendar, Bell, Play, Pause, XCircle, CheckCircle, Clock, BarChart3 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { CandidateManagement } from "@/components/admin/candidate-management";
import { CodeGenerator } from "@/components/admin/code-generator";
import { NotificationSender } from "@/components/admin/notification-sender";
import { getEventById, updateEventStatus } from "@/app/actions/events";
import { use } from "react";

type Tab = "overview" | "candidates" | "codes" | "notifications";

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: any }> = {
  draft:   { label: "Draft",   color: "text-slate-400", bg: "bg-slate-500/20 border-slate-500/30", icon: Clock },
  live:    { label: "Live",    color: "text-green-400",  bg: "bg-green-500/20 border-green-500/30",  icon: Play },
  paused:  { label: "Paused", color: "text-yellow-400", bg: "bg-yellow-500/20 border-yellow-500/30", icon: Pause },
  closed:  { label: "Closed", color: "text-rose-400",   bg: "bg-rose-500/20 border-rose-500/30",    icon: XCircle },
};

export default function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const eventId = resolvedParams.id;
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [event, setEvent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusError, setStatusError] = useState("");

  useEffect(() => { fetchEvent(); }, [eventId]);

  const fetchEvent = async () => {
    setLoading(true);
    const { data } = await getEventById(eventId);
    if (data) setEvent(data);
    setLoading(false);
  };

  const handleStatusChange = async (newStatus: string) => {
    setStatusLoading(true);
    setStatusError("");
    const { data, error } = await updateEventStatus(eventId, newStatus);
    if (data) {
      setEvent((prev: any) => ({ ...prev, voting_status: newStatus }));
    } else {
      setStatusError(error || "Failed to update status");
    }
    setStatusLoading(false);
  };

  const tabs = [
    { id: "overview",      label: "Overview",             icon: Settings },
    { id: "candidates",    label: "Categories & Candidates", icon: Users },
    { id: "codes",         label: "Voting Codes",         icon: Key },
    { id: "notifications", label: "Notifications",        icon: Bell },
  ] as const;

  const status = event?.voting_status || "draft";
  const statusCfg = STATUS_CONFIG[status] || STATUS_CONFIG.draft;
  const StatusIcon = statusCfg.icon;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div>
          <Link href="/dashboard/events" className="inline-flex items-center text-sm text-white/50 hover:text-white mb-2 transition-colors">
            <ArrowLeft className="h-4 w-4 mr-1" /> Back to Events
          </Link>
          <h1 className="text-3xl font-bold tracking-tight text-white">{event ? event.title : "Loading..."}</h1>
          <div className="flex items-center gap-3 mt-2">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${statusCfg.bg} ${statusCfg.color}`}>
              <StatusIcon className="h-3 w-3" /> {statusCfg.label}
            </span>
            {statusError && <span className="text-xs text-red-400">{statusError}</span>}
          </div>
        </div>

        {/* Status control buttons */}
        <div className="flex flex-wrap gap-2 shrink-0">
          {status === "draft" && (
            <Button onClick={() => handleStatusChange("live")} disabled={statusLoading}
              className="bg-green-600 hover:bg-green-700 text-white gap-2">
              <Play className="h-4 w-4" /> Start Voting
            </Button>
          )}
          {status === "live" && (
            <Button onClick={() => handleStatusChange("paused")} disabled={statusLoading}
              variant="secondary" className="bg-yellow-500/20 text-yellow-300 border-yellow-500/30 hover:bg-yellow-500/30 gap-2">
              <Pause className="h-4 w-4" /> Pause Voting
            </Button>
          )}
          {status === "paused" && (
            <Button onClick={() => handleStatusChange("live")} disabled={statusLoading}
              className="bg-green-600 hover:bg-green-700 text-white gap-2">
              <Play className="h-4 w-4" /> Resume Voting
            </Button>
          )}
          {(status === "live" || status === "paused") && (
            <Button onClick={() => handleStatusChange("closed")} disabled={statusLoading}
              className="bg-rose-600 hover:bg-rose-700 text-white gap-2">
              <XCircle className="h-4 w-4" /> Close Event
            </Button>
          )}
          {status === "closed" && (
            <Link href={`/results/${eventId}`} target="_blank">
              <Button className="bg-indigo-600 hover:bg-indigo-700 text-white gap-2">
                <BarChart3 className="h-4 w-4" /> View Final Results
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto pb-1 hide-scrollbar">
        <div className="flex space-x-1 bg-white/5 p-1 rounded-xl border border-white/10 shrink-0">
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button key={tab.id} onClick={() => setActiveTab(tab.id as Tab)}
                className={`relative flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                  isActive ? "text-white" : "text-white/50 hover:text-white hover:bg-white/5"
                }`}>
                {isActive && (
                  <motion.div layoutId="active-tab-bg" className="absolute inset-0 bg-white/10 rounded-lg" transition={{ type: "spring", bounce: 0.2, duration: 0.5 }} />
                )}
                <Icon className="h-4 w-4 relative z-10" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="min-h-[400px]">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-white/40">Loading event details...</div>
        ) : (
          <AnimatePresence mode="wait">
            {activeTab === "overview" && (
              <motion.div key="overview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Card className="bg-white/5 backdrop-blur-xl border-white/10 lg:col-span-2">
                  <CardHeader><CardTitle>Event Overview</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    <div className="aspect-video w-full rounded-xl overflow-hidden border border-white/10">
                      <img
                        src={event?.banner_url || "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=1000"}
                        alt="Event Banner" className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4 pt-2">
                      <div className="flex items-center gap-3 text-white/70">
                        <Calendar className="h-4 w-4 text-purple-400 shrink-0" />
                        <div><p className="text-xs text-white/40">Start Date</p>
                          <p className="font-medium text-sm">{event ? new Date(event.start_date).toLocaleDateString() : ""}</p></div>
                      </div>
                      <div className="flex items-center gap-3 text-white/70">
                        <Calendar className="h-4 w-4 text-blue-400 shrink-0" />
                        <div><p className="text-xs text-white/40">End Date</p>
                          <p className="font-medium text-sm">{event ? new Date(event.end_date).toLocaleDateString() : ""}</p></div>
                      </div>
                      {event?.description && (
                        <div className="sm:col-span-2">
                          <p className="text-xs text-white/40 mb-1">Description</p>
                          <p className="text-sm text-white/70">{event.description}</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-white/5 backdrop-blur-xl border-white/10">
                  <CardHeader><CardTitle>Quick Stats</CardTitle></CardHeader>
                  <CardContent className="space-y-5">
                    <div>
                      <p className="text-xs text-white/40 mb-2">Status</p>
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${statusCfg.bg} ${statusCfg.color}`}>
                        <StatusIcon className="h-3 w-3" /> {statusCfg.label}
                      </span>
                    </div>
                    <div>
                      <p className="text-xs text-white/40 mb-1">Categories</p>
                      <p className="text-2xl font-bold text-white">{event?.categories?.length || 0}</p>
                    </div>
                    <div>
                      <p className="text-xs text-white/40 mb-1">Total Candidates</p>
                      <p className="text-2xl font-bold text-white">
                        {event?.categories?.reduce((sum: number, c: any) => sum + (c.candidates?.length || 0), 0) || 0}
                      </p>
                    </div>
                    {status === "live" && (
                      <Link href={`/results/${eventId}`} target="_blank" className="block">
                        <Button variant="secondary" className="w-full bg-indigo-500/20 text-indigo-300 border-indigo-500/30 hover:bg-indigo-500/30 gap-2">
                          <BarChart3 className="h-4 w-4" /> Live Results →
                        </Button>
                      </Link>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {activeTab === "candidates" && (
              <motion.div key="candidates" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <CandidateManagement eventId={eventId} initialCategories={event?.categories || []} />
              </motion.div>
            )}

            {activeTab === "codes" && (
              <motion.div key="codes" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <CodeGenerator eventId={eventId} />
              </motion.div>
            )}

            {activeTab === "notifications" && (
              <motion.div key="notifications" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <NotificationSender eventId={eventId} />
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
