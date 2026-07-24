"use client";

import { use, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, ChevronLeft, Sparkles, Trophy } from "lucide-react";
import Countdown from "@/components/voting/countdown";

import { getPublicEventResults } from "@/app/actions/voting";

type Candidate = {
  id: string;
  name: string;
  candidate_number: string;
  votes: { count: number }[];
};

type Category = {
  id: string;
  name: string;
  candidates: Candidate[];
};

export default function RevealPage({ params }: { params: Promise<{ eventSlug: string }> }) {
  const { eventSlug } = use(params);
  const [currentCategoryIndex, setCurrentCategoryIndex] = useState(0);
  const [revealState, setRevealState] = useState<"hidden" | "countdown" | "revealed" | "loading">("loading");
  const [categories, setCategories] = useState<Category[]>([]);
  const [eventTitle, setEventTitle] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      const res = await getPublicEventResults(eventSlug);
      if (res.data?.categories) {
        // Filter out categories with no candidates
        const validCategories = res.data.categories.filter((c: any) => c.candidates?.length > 0);
        setCategories(validCategories);
        setEventTitle(res.data.event.title);
        setRevealState(validCategories.length > 0 ? "hidden" : "revealed");
      }
    };
    fetchData();
  }, [eventSlug]);

  const currentCategory = categories[currentCategoryIndex];
  
  // Calculate winner for current category
  const getWinner = (category: Category) => {
    if (!category || !category.candidates) return null;
    return [...category.candidates].sort((a, b) => 
      (b.votes?.[0]?.count || 0) - (a.votes?.[0]?.count || 0)
    )[0];
  };

  const winner = currentCategory ? getWinner(currentCategory) : null;

  const handleNext = () => {
    if (currentCategoryIndex < categories.length - 1) {
      setCurrentCategoryIndex(prev => prev + 1);
      setRevealState("hidden");
    }
  };

  const handlePrev = () => {
    if (currentCategoryIndex > 0) {
      setCurrentCategoryIndex(prev => prev - 1);
      setRevealState("hidden");
    }
  };

  const handleReveal = () => {
    setRevealState("countdown");
  };

  const onCountdownComplete = () => {
    setRevealState("revealed");
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-900 dark:text-white overflow-hidden flex flex-col font-sans selection:bg-amber-500/30">
      {revealState === "loading" && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950 z-50">
          <p className="text-amber-500 text-xl animate-pulse">Loading Results...</p>
        </div>
      )}
      
      {/* Background ambient lighting */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-blue-500/10 rounded-full blur-[120px] opacity-50" />
        {revealState === "revealed" && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] bg-amber-500/20 rounded-full blur-[150px]" 
          />
        )}
      </div>

      {/* Main Content */}
      <main className="relative z-10 flex-grow flex flex-col items-center justify-center p-8 md:p-24 text-center">
        <AnimatePresence mode="wait">
          {categories.length > 0 && currentCategory && (
            <motion.div
              key={currentCategory.id + revealState}
              initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -20, filter: "blur(10px)" }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-5xl"
          >
            {revealState === "hidden" && (
              <div className="space-y-12">
                <div className="space-y-4">
                  <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="text-amber-500 font-semibold tracking-[0.2em] uppercase text-sm"
                  >
                    Category {currentCategoryIndex + 1} of {categories.length}
                  </motion.p>
                  <h1 className="text-6xl md:text-8xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white to-white/50">
                    {currentCategory.name}
                  </h1>
                  <p className="text-xl md:text-2xl text-slate-500 dark:text-slate-400 max-w-2xl mx-auto font-light">
                    {eventTitle}
                  </p>
                </div>

                <div className="pt-12 border-t border-slate-200 dark:border-white/10">
                  <h3 className="text-slate-500 uppercase tracking-widest text-sm font-semibold mb-8">The Nominees</h3>
                  <div className="flex flex-wrap justify-center gap-6">
                    {currentCategory.candidates.map((nominee, i) => (
                      <motion.div
                        key={nominee.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.4 + (i * 0.1) }}
                        className="px-6 py-3 rounded-full bg-white/50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-lg font-medium text-slate-600 dark:text-slate-300"
                      >
                        {nominee.name}
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {revealState === "revealed" && (
              <div className="space-y-8 relative">
                {/* Spotlight effect for winner */}
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "150vh", opacity: 0.15 }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                  className="absolute top-[-50vh] left-1/2 -translate-x-1/2 w-[300px] bg-gradient-to-b from-amber-200 via-amber-500 to-transparent blur-[40px] pointer-events-none"
                />

                <motion.div
                  initial={{ scale: 0.8, opacity: 0, rotateY: 90 }}
                  animate={{ scale: 1, opacity: 1, rotateY: 0 }}
                  transition={{ type: "spring", damping: 20, stiffness: 100, duration: 1 }}
                  className="relative mx-auto w-40 h-40 md:w-56 md:h-56 bg-gradient-to-br from-amber-300 to-amber-600 rounded-full flex items-center justify-center shadow-[0_0_80px_rgba(245,158,11,0.5)] border-4 border-amber-200/50"
                >
                  <Trophy className="w-20 h-20 md:w-28 md:h-28 text-slate-900 dark:text-white drop-shadow-lg" />
                </motion.div>
                
                <div className="space-y-4 pt-8">
                  <motion.p 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="text-amber-500 text-xl font-medium tracking-widest uppercase flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-5 h-5" />
                    The Winner Is
                    <Sparkles className="w-5 h-5" />
                  </motion.p>
                  
                  <motion.h2 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 }}
                    className="text-7xl md:text-9xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-white via-amber-100 to-amber-600 drop-shadow-sm"
                  >
                    {winner?.name}
                  </motion.h2>
                  
                  <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.2 }}
                    className="text-2xl text-slate-500 dark:text-slate-400 font-light"
                  >
                    {winner?.votes?.[0]?.count || 0} Votes
                  </motion.p>
                </div>
              </div>
            )}
            </motion.div>
          )}
          
          {categories.length === 0 && revealState !== "loading" && (
            <div className="text-center text-white/50 text-2xl">
              No results to display.
            </div>
          )}
        </AnimatePresence>
      </main>

      {/* Presenter Controls (Hidden from main projector view typically, but shown here for functionality) */}
      <div className="relative z-50 flex items-center justify-between p-6 bg-black/50 backdrop-blur-md border-t border-white/5 opacity-20 hover:opacity-100 transition-opacity duration-300">
        <button 
          onClick={handlePrev}
          disabled={currentCategoryIndex === 0 || revealState === "countdown"}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed transition-colors font-medium text-sm"
        >
          <ChevronLeft className="w-4 h-4" /> Previous
        </button>

        {revealState === "hidden" && (
          <button 
            onClick={handleReveal}
            className="flex items-center gap-2 px-8 py-3 rounded-full bg-amber-500 hover:bg-amber-400 text-black font-bold tracking-wide transition-transform hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(245,158,11,0.3)]"
          >
            <Sparkles className="w-5 h-5" />
            REVEAL WINNER
          </button>
        )}

        <button 
          onClick={handleNext}
          disabled={currentCategoryIndex === categories.length - 1 || revealState === "countdown"}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed transition-colors font-medium text-sm"
        >
          Next <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Fullscreen Countdown Overlay */}
      {revealState === "countdown" && (
        <Countdown onComplete={onCountdownComplete} />
      )}
    </div>
  );
}
