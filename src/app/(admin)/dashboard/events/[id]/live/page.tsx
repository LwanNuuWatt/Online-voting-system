"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { motion } from "framer-motion";
import { Users, Activity, Play, Square, Trophy, Sparkles } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { getEventAnalytics } from "@/app/actions/events";
import { getAIInsights } from "@/app/actions/ai";
import { use } from "react";

export default function LiveDashboardPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const [eventData, setEventData] = useState<any>(null);
  const [liveVotes, setLiveVotes] = useState(0);
  const [loading, setLoading] = useState(true);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  useEffect(() => {
    let mounted = true;

    const fetchData = async () => {
      const { data, error } = await getEventAnalytics(resolvedParams.id);
      if (data && mounted) {
        setEventData(data);
        // Calculate initial total votes
        let total = 0;
        data.categories?.forEach((cat: any) => {
          cat.candidates?.forEach((cand: any) => {
            total += cand.votes?.[0]?.count || 0;
          });
        });
        setLiveVotes(total);
      }
      setLoading(false);
    };
    
    fetchData();

    // Set up Realtime subscription
    const supabase = createClient();
    const channel = supabase
      .channel('live-votes')
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'votes',
        filter: `event_id=eq.${resolvedParams.id}`
      }, (payload) => {
        setLiveVotes(prev => prev + 1);
        // Also refresh the specific candidate counts by re-fetching
        return; // Set up real-time later if needed
      })
      .subscribe();

    return () => {
      mounted = false;
      supabase.removeChannel(channel);
    };
  }, [resolvedParams.id]);

  const fetchAIInsights = async () => {
    if (!eventData) return;
    setLoadingAi(true);
    const insights = await getAIInsights(eventData);
    if (insights && insights.data) {
      setAiSummary(insights.data);
    }
    setLoadingAi(false);
  };

  if (loading) return <div className="p-8 text-slate-500 dark:text-slate-400">Loading live dashboard...</div>;
  if (!eventData) return <div className="p-8 text-center text-red-400">Failed to load event data.</div>;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Link
            href={`/dashboard/events/${resolvedParams.id}`}
            className="inline-flex items-center text-sm text-slate-500 dark:text-slate-400 hover:text-indigo-400 transition-colors mb-2"
          ></Link>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
            <Activity className="w-8 h-8 text-green-400" />
            Live Dashboard
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Real-time vote tracking for {eventData.event.title}</p>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" className="border-red-500/50 text-red-400 hover:bg-red-500/10">
            <Square className="w-4 h-4 mr-2" /> Stop Voting
          </Button>
          <Link href={`/reveal/${eventData.event.id}`}>
            <Button className="bg-gradient-to-r from-purple-600 to-indigo-600 text-slate-900 dark:text-white">
              <Trophy className="w-4 h-4 mr-2" /> Reveal Results
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-white/50 dark:bg-white/5 backdrop-blur-xl border-slate-200 dark:border-white/10 md:col-span-1">
          <CardHeader>
            <CardTitle className="text-slate-600 dark:text-slate-300 flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-400" />
              Total Votes Cast
            </CardTitle>
          </CardHeader>
          <CardContent>
            <motion.div
              key={liveVotes}
              initial={{ scale: 1.5, color: "#4ade80" }}
              animate={{ scale: 1, color: "#ffffff" }}
              className="text-6xl font-bold"
            >
              {liveVotes}
            </motion.div>
            <p className="text-sm text-green-400 mt-2 flex items-center gap-1">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
              </span>
              Live updates active
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white/50 dark:bg-white/5 backdrop-blur-xl border-slate-200 dark:border-white/10 md:col-span-2">
          <CardHeader>
            <CardTitle className="text-slate-600 dark:text-slate-300">Live Leaderboard</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {eventData.categories?.map((category: any) => (
                <div key={category.id} className="space-y-3">
                  <h3 className="font-semibold text-white/80 border-b border-slate-200 dark:border-white/10 pb-2">{category.name}</h3>
                  <div className="space-y-2">
                    {category.candidates
                      ?.sort((a: any, b: any) => (b.votes?.[0]?.count || 0) - (a.votes?.[0]?.count || 0))
                      .map((candidate: any, index: number) => {
                        const votes = candidate.votes?.[0]?.count || 0;
                        const percentage = liveVotes > 0 ? (votes / liveVotes) * 100 : 0;
                        
                        return (
                          <div key={candidate.id} className="relative">
                            <div className="flex justify-between text-sm mb-1">
                              <span className="text-slate-900 dark:text-white">
                                {index === 0 && votes > 0 && "👑 "}
                                {candidate.name}
                              </span>
                              <span className="text-white/60 font-mono">{votes} votes</span>
                            </div>
                            <div className="h-2 w-full bg-white/50 dark:bg-white/5 rounded-full overflow-hidden">
                              <motion.div 
                                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
                                initial={{ width: 0 }}
                                animate={{ width: `${percentage}%` }}
                                transition={{ duration: 0.5 }}
                              />
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              ))}
              
              {(!eventData.categories || eventData.categories.length === 0) && (
                <p className="text-white/40 text-sm">No categories found for this event.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border-indigo-500/20 backdrop-blur-md overflow-hidden mt-6">
        <CardHeader className="border-b border-indigo-500/10 flex flex-row items-center justify-between">
          <CardTitle className="text-xl text-indigo-300 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            Live AI Analysis
          </CardTitle>
          <Button onClick={fetchAIInsights} disabled={loadingAi} variant="secondary" className="bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 border-indigo-500/20">
            {loadingAi ? "Analyzing..." : "Generate Insights"}
          </Button>
        </CardHeader>
        <CardContent className="p-6">
          {loadingAi ? (
            <div className="flex items-center space-x-2 text-indigo-300/60 animate-pulse">
              <Sparkles className="w-4 h-4" />
              <span>Generating real-time insights...</span>
            </div>
          ) : aiSummary ? (
            <div className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
              {aiSummary}
            </div>
          ) : (
            <div className="text-slate-500">
              Click generate to get an AI-powered summary of the current voting trends.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
