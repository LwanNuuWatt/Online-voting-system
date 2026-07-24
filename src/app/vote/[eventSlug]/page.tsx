"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { CandidateCard } from "@/components/voting/candidate-card";
import { CheckCircle2, ChevronRight, AlertCircle, X } from "lucide-react";
import { getPublicEvent, submitVote, validateVotingCode } from "@/app/actions/voting";
import { createClient } from "@/lib/supabase/client";

export default function VotingFlowPage({ 
  params,
  searchParams
}: { 
  params: Promise<{ eventSlug: string }>;
  searchParams: Promise<{ code?: string }>;
}) {
  const router = useRouter();
  const { eventSlug } = use(params);
  const { code } = use(searchParams);

  const [event, setEvent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    if (!code) {
      router.replace("/vote");
      return;
    }

    async function loadData() {
      // Validate code again just in case
      const codeRes = await validateVotingCode(code as string);
      if (codeRes.error) {
        setError(codeRes.error);
        setLoading(false);
        return;
      }

      const res = await getPublicEvent(eventSlug);
      if (res.error) {
        setError(res.error);
        setLoading(false);
        return;
      }
      
      const eventData = res.data;
      if (eventData && new Date() > new Date(eventData.end_date)) {
        router.replace(`/results/${eventSlug}`);
        return;
      }
      
      setEvent(eventData);
      setLoading(false);
    }
    loadData();
  }, [eventSlug, code, router]);

  useEffect(() => {
    if (!event) return;
    
    const supabase = createClient();
    const channel = supabase
      .channel(`public:notifications:event_id=eq.${event.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `event_id=eq.${event.id}`
        },
        (payload) => {
          setNotifications(prev => [...prev, payload.new]);
          setTimeout(() => {
            setNotifications(prev => prev.filter(n => n.id !== payload.new.id));
          }, 5000);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [event]);

  const handleSelect = (categoryId: string, candidateId: string) => {
    setSelected(prev => ({
      ...prev,
      [categoryId]: prev[categoryId] === candidateId ? "" : candidateId
    }));
  };

  const handleSubmit = async () => {
    if (!code) return;
    setIsSubmitting(true);
    
    const candidateIds = Object.values(selected).filter(Boolean);
    const res = await submitVote(code, candidateIds);
    
    if (res.error) {
      setError(res.error);
      setIsSubmitting(false);
    } else {
      router.push(`/results/${eventSlug}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="bg-white p-6 rounded-xl shadow-sm text-center max-w-md w-full">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Notice</h2>
          <p className="text-gray-500 mb-6">{error}</p>
          <button onClick={() => router.push("/vote")} className="bg-indigo-600 text-slate-900 dark:text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors">Return to start</button>
        </div>
      </div>
    );
  }

  if (!event) return null;

  const totalSelected = Object.values(selected).filter(Boolean).length;
  const isReady = totalSelected > 0;

  return (
    <div className="min-h-screen bg-gray-50 pb-32">
      {/* Notifications */}
      <div className="fixed top-4 left-0 right-0 z-50 flex flex-col items-center gap-2 pointer-events-none px-4">
        <AnimatePresence>
          {notifications.map(note => (
            <motion.div
              key={note.id}
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
              className="bg-white border-l-4 border-indigo-500 shadow-lg rounded-r-xl p-4 flex items-start gap-3 w-full max-w-md pointer-events-auto"
            >
              <div className="flex-1">
                <h4 className="text-sm font-bold text-gray-900">{note.title || "New Notification"}</h4>
                <p className="text-sm text-gray-500 mt-0.5">{note.message}</p>
              </div>
              <button onClick={() => setNotifications(prev => prev.filter(n => n.id !== note.id))} className="text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-gray-200 px-4 py-4 shadow-sm">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">{event.title}</h1>
            <p className="text-sm text-gray-500">Select your favorites (Optional)</p>
          </div>
          <div className="flex items-center gap-1.5 bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-full text-sm font-medium">
            <CheckCircle2 className="w-4 h-4" />
            <span>{totalSelected} / {event.categories?.length || 0}</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 py-8 space-y-12">
        {event.categories?.map((category: any, index: number) => (
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            key={category.id} 
            className="space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  {category.name}
                  {selected[category.id] && (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-2.5 h-2.5 bg-indigo-600 rounded-full" />
                  )}
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {category.candidates?.map((candidate: any) => (
                <CandidateCard
                  key={candidate.id}
                  candidate={{
                    ...candidate,
                    number: candidate.candidate_number ? `No. ${candidate.candidate_number}` : "",
                    imageUrl: candidate.photo_url,
                    description: candidate.bio,
                  }}
                  isSelected={selected[category.id] === candidate.id}
                  onSelect={() => handleSelect(category.id, candidate.id)}
                />
              ))}
            </div>
          </motion.section>
        ))}
      </main>

      {/* Floating Action Button */}
      <AnimatePresence>
        <motion.div
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          className="fixed bottom-0 left-0 w-full p-4 z-50 pointer-events-none"
        >
          <div className="max-w-3xl mx-auto flex justify-end">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSubmit}
              disabled={isSubmitting}
              className={`pointer-events-auto flex items-center gap-2 px-8 py-4 rounded-full font-bold shadow-xl transition-all duration-300 ${
                isReady 
                  ? "bg-indigo-600 text-slate-900 dark:text-white shadow-indigo-200" 
                  : "bg-white text-gray-900 border border-gray-200"
              }`}
            >
              {isSubmitting ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                  className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                />
              ) : (
                <>
                  {isReady ? "Submit Vote" : "Skip All & Submit"}
                  <ChevronRight className="w-5 h-5" />
                </>
              )}
            </motion.button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
