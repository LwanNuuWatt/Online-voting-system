"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Users, Loader2, MessageCircle, Home, CheckCircle } from "lucide-react";
import { getPublicEventResults } from "@/app/actions/voting";
import { createClient } from "@/lib/supabase/client";

export default function LiveResultsPage({ params }: { params: Promise<{ eventSlug: string }> }) {
  const router = useRouter();
  const resolvedParams = use(params);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<any[]>([]);

  // We are treating eventSlug as eventId for now
  const eventId = resolvedParams.eventSlug; 

  const fetchResults = async () => {
    const { data: analytics } = await getPublicEventResults(eventId);
    if (analytics) {
      // Sort candidates by vote count descending
      const sortedCategories = analytics.categories.map((cat: any) => ({
        ...cat,
        candidates: cat.candidates.sort((a: any, b: any) => {
          const votesA = a.votes[0]?.count || 0;
          const votesB = b.votes[0]?.count || 0;
          return votesB - votesA;
        })
      }));
      setData({ ...analytics, categories: sortedCategories });
    }
  };

  useEffect(() => {
    fetchResults().then(() => setLoading(false));

    const supabase = createClient();
    
    // Subscribe to new votes
    const votesSubscription = supabase
      .channel('public:votes')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'votes' }, (payload) => {
        // Refetch analytics when a new vote comes in
        fetchResults();
      })
      .subscribe();

    // Subscribe to notifications
    const notesSubscription = supabase
      .channel('public:notifications')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `event_id=eq.${eventId}` }, (payload) => {
        setNotifications(prev => [...prev, payload.new]);
        // Auto remove notification after 10 seconds
        setTimeout(() => {
          setNotifications(prev => prev.filter(n => n.id !== payload.new.id));
        }, 10000);
      })
      .subscribe();

    // Subscribe to event status changes
    const eventSubscription = supabase
      .channel('public:events')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'events', filter: `id=eq.${eventId}` }, (payload) => {
        setData((prev: any) => {
          if (!prev) return prev;
          return { ...prev, event: { ...prev.event, voting_status: payload.new.voting_status } };
        });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(votesSubscription);
      supabase.removeChannel(notesSubscription);
      supabase.removeChannel(eventSubscription);
    };
  }, [eventId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center">
        <Loader2 className="w-12 h-12 text-indigo-500 animate-spin mb-4" />
        <p className="text-slate-500 dark:text-slate-400">Loading live results...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center">
        <div className="text-rose-400 text-xl font-bold">Event not found or results unavailable.</div>
      </div>
    );
  }

  const isClosed = data.event.voting_status === 'closed' || data.event.voting_status === 'completed';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 py-12 px-4 relative overflow-hidden">
      {/* Decorative background blobs */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-indigo-500/20 rounded-full blur-[120px] -translate-x-1/2 -translate-y-1/2 z-0 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-purple-500/10 rounded-full blur-[150px] translate-x-1/3 translate-y-1/3 z-0 pointer-events-none" />

      <main className="max-w-6xl mx-auto relative z-10 space-y-12">
        
        {/* Header */}
        <header className="text-center space-y-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border font-medium tracking-wider uppercase text-sm mb-4 ${
              isClosed ? "bg-green-500/10 border-green-500/20 text-green-400" : "bg-indigo-500/10 border-indigo-500/20 text-indigo-400"
            }`}
          >
            {!isClosed && (
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-500"></span>
              </span>
            )}
            {isClosed ? "Event Closed" : "Live Results"}
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-6xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70"
          >
            {data.event.title}
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg md:text-xl text-slate-500 dark:text-slate-400 max-w-2xl mx-auto"
          >
            {isClosed ? "The voting has ended. Here are the final winners!" : "Watch the leaderboard update in real-time as votes are cast."}
          </motion.p>
        </header>

        {isClosed && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex justify-center mb-8"
          >
            <button 
              onClick={() => router.push("/")}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-full font-bold shadow-xl shadow-indigo-500/20 transition-all flex items-center gap-2"
            >
              <Home className="w-5 h-5" /> Return to Homepage
            </button>
          </motion.div>
        )}

        {/* Categories Grid */}
        <div className="grid lg:grid-cols-2 gap-12 pb-24">
          {data.categories.map((category: any, index: number) => {
            const hasVotes = category.candidates.some((c: any) => (c.votes[0]?.count || 0) > 0);
            
            return (
              <motion.section
                key={category.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + index * 0.1 }}
                className={`space-y-6 bg-white/50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur-md relative overflow-hidden ${
                  isClosed ? "ring-2 ring-indigo-500/30" : ""
                }`}
              >
                {/* Winner Crown Graphic if Closed */}
                {isClosed && hasVotes && (
                  <div className="absolute -top-12 -right-12 text-yellow-400/20 rotate-12 pointer-events-none">
                    <Trophy className="w-48 h-48" />
                  </div>
                )}

                <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-4 relative z-10">
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
                    {isClosed ? <CheckCircle className="w-6 h-6 text-green-400" /> : <Trophy className="w-6 h-6 text-yellow-400" />}
                    {category.name}
                  </h2>
                </div>

                <div className="space-y-4 relative z-10">
                  <AnimatePresence>
                    {category.candidates.map((candidate: any, cIndex: number) => {
                      const votes = candidate.votes[0]?.count || 0;
                      // Winner logic: Is closed and is first and has votes
                      const isWinner = isClosed && cIndex === 0 && votes > 0;
                      
                      // Leading logic: Not closed, is first and has votes
                      const isLeading = !isClosed && cIndex === 0 && votes > 0;
                      
                      return (
                        <motion.div 
                          key={candidate.id}
                          layout
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${
                            isWinner 
                              ? 'bg-gradient-to-r from-yellow-500/20 to-amber-500/10 border-yellow-500/40' 
                              : isLeading 
                                ? 'bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border-indigo-500/30'
                                : 'bg-white/50 dark:bg-white/5 border-white/5'
                          }`}
                        >
                          <div className={`flex items-center justify-center w-12 h-12 rounded-full font-bold text-xl shrink-0 ${
                            cIndex === 0 ? 'bg-yellow-400 text-yellow-950 shadow-lg shadow-yellow-400/20' :
                            cIndex === 1 ? 'bg-slate-300 text-slate-800' :
                            cIndex === 2 ? 'bg-amber-600 text-amber-950' :
                            'bg-white/10 text-slate-500 dark:text-slate-400'
                          }`}>
                            {cIndex + 1}
                          </div>
                          
                          <div className="w-14 h-14 rounded-full overflow-hidden shrink-0 border-2 border-slate-200 dark:border-white/10">
                            {candidate.photo_url ? (
                              <img src={candidate.photo_url} alt={candidate.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full bg-white/10 flex items-center justify-center">
                                <Users className="w-6 h-6 text-white/50" />
                              </div>
                            )}
                          </div>

                          <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-slate-900 dark:text-white text-lg truncate flex items-center gap-2">
                              {candidate.name}
                              {isWinner && <span className="px-2 py-0.5 rounded text-xs bg-yellow-400 text-yellow-950 uppercase font-black tracking-wider">Winner</span>}
                            </h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400">#{candidate.candidate_number}</p>
                          </div>

                          <div className="text-right">
                            <div className={`text-2xl font-black ${isWinner ? 'text-yellow-400' : isLeading ? 'text-indigo-400' : 'text-slate-900 dark:text-white'}`}>
                              {votes}
                            </div>
                            <div className="text-xs text-slate-500 font-medium uppercase tracking-wider">
                              Votes
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                  
                  {category.candidates.length === 0 && (
                    <div className="text-center py-8 text-slate-500">
                      No candidates listed yet.
                    </div>
                  )}
                </div>
              </motion.section>
            );
          })}
        </div>
      </main>

      {/* Floating Notifications (Chat bot style) */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 w-full max-w-sm pointer-events-none">
        <AnimatePresence>
          {notifications.map((note) => (
            <motion.div
              key={note.id}
              initial={{ opacity: 0, x: 50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 50, scale: 0.9 }}
              className="pointer-events-auto bg-slate-800/90 backdrop-blur-md border border-slate-700 p-4 rounded-2xl shadow-2xl flex gap-4"
            >
              <div className="shrink-0 w-10 h-10 bg-indigo-500/20 rounded-full flex items-center justify-center mt-1">
                <MessageCircle className="w-5 h-5 text-indigo-400" />
              </div>
              <div>
                <p className="text-xs text-indigo-400 font-bold mb-1">Admin Announcement</p>
                <p className="text-slate-200 text-sm">{note.message}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
