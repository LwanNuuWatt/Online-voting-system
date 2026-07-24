"use client";

import { useEffect, useState, use } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Trophy, Users, Download, BarChart3, CheckCircle, Loader2 } from "lucide-react";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getEventAnalytics } from "@/app/actions/events";

export default function HistoryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const eventId = resolvedParams.id;

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    getEventAnalytics(eventId).then(({ data }) => {
      if (data) setData(data);
      setLoading(false);
    });
  }, [eventId]);

  const handleExportPDF = async () => {
    if (!data) return;
    setExporting(true);
    const { default: jsPDF } = await import("jspdf");
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const pageWidth = pdf.internal.pageSize.getWidth();
    let y = 20;

    // Title
    pdf.setFontSize(22);
    pdf.setFont("helvetica", "bold");
    pdf.setTextColor(30, 27, 75);
    pdf.text("VotePulse — Event Results Report", pageWidth / 2, y, { align: "center" });
    y += 12;

    pdf.setFontSize(14);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(80, 80, 100);
    pdf.text(data.event.title, pageWidth / 2, y, { align: "center" });
    y += 8;

    pdf.setFontSize(10);
    pdf.setTextColor(130, 130, 150);
    pdf.text(`Report generated on ${new Date().toLocaleString()}`, pageWidth / 2, y, { align: "center" });
    y += 14;

    // Separator
    pdf.setDrawColor(200, 200, 220);
    pdf.line(14, y, pageWidth - 14, y);
    y += 10;

    // Categories
    for (const cat of data.categories || []) {
      pdf.setFontSize(13);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(60, 50, 130);
      pdf.text(`📋 ${cat.name}`, 14, y);
      y += 8;

      const sorted = [...(cat.candidates || [])].sort((a: any, b: any) => (b.votes[0]?.count || 0) - (a.votes[0]?.count || 0));
      const totalVotes = sorted.reduce((sum: number, c: any) => sum + (c.votes[0]?.count || 0), 0);

      for (let i = 0; i < sorted.length; i++) {
        const c = sorted[i];
        const votes = c.votes[0]?.count || 0;
        const pct = totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;
        const rankLabel = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `   ${i + 1}.`;

        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(11);
        pdf.setTextColor(40, 40, 60);
        pdf.text(`${rankLabel}  ${c.name}  (#${c.candidate_number || "N/A"})`, 20, y);
        pdf.setTextColor(100, 100, 200);
        pdf.text(`${votes} votes  (${pct}%)`, pageWidth - 14, y, { align: "right" });
        y += 7;

        if (y > 270) { pdf.addPage(); y = 20; }
      }
      y += 6;
      pdf.setDrawColor(220, 220, 240);
      pdf.line(14, y, pageWidth - 14, y);
      y += 10;

      if (y > 260) { pdf.addPage(); y = 20; }
    }

    pdf.save(`event-results-${data.event.title.replace(/\s+/g, "-").toLowerCase()}.pdf`);
    setExporting(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin mr-3" /> Loading results...
      </div>
    );
  }

  if (!data) {
    return <div className="text-rose-400 text-center py-20">Could not load event data.</div>;
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Link href="/dashboard/history" className="inline-flex items-center text-sm text-white/50 hover:text-white mb-2 transition-colors">
            <ArrowLeft className="h-4 w-4 mr-1" /> Back to History
          </Link>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <Trophy className="h-8 w-8 text-yellow-400" /> {data.event.title}
          </h1>
          <div className="mt-2 flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30">Closed</span>
            <span className="text-sm text-white/40">Final results</span>
          </div>
        </div>
        <Button onClick={handleExportPDF} disabled={exporting} className="bg-green-600 hover:bg-green-700 text-white gap-2">
          {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          Export PDF Report
        </Button>
      </div>

      {/* Categories */}
      <div className="space-y-8">
        {(data.categories || []).map((cat: any, catIdx: number) => {
          const sorted = [...(cat.candidates || [])].sort((a: any, b: any) => (b.votes[0]?.count || 0) - (a.votes[0]?.count || 0));
          const totalVotes = sorted.reduce((sum: number, c: any) => sum + (c.votes[0]?.count || 0), 0);

          return (
            <motion.div key={cat.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: catIdx * 0.1 }}>
              <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
                <CardHeader className="flex flex-row items-center gap-3 border-b border-white/10">
                  <CheckCircle className="h-5 w-5 text-green-400" />
                  <CardTitle className="text-xl text-white">{cat.name}</CardTitle>
                  <span className="ml-auto text-sm text-white/40">{totalVotes} total votes</span>
                </CardHeader>
                <CardContent className="pt-6 space-y-3">
                  {sorted.length === 0 ? (
                    <p className="text-white/30 text-center py-6">No candidates in this category.</p>
                  ) : (
                    sorted.map((c: any, i: number) => {
                      const votes = c.votes[0]?.count || 0;
                      const pct = totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;
                      const isWinner = i === 0 && votes > 0;

                      return (
                        <motion.div key={c.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                          <div className={`p-4 rounded-xl border ${isWinner ? "bg-yellow-500/10 border-yellow-500/30" : "bg-white/5 border-white/10"}`}>
                            <div className="flex items-center gap-3 mb-2">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-black shrink-0 ${
                                i === 0 ? "bg-yellow-400 text-yellow-950" : i === 1 ? "bg-slate-300 text-slate-800" : i === 2 ? "bg-amber-600 text-amber-950" : "bg-white/10 text-white/60"
                              }`}>{i + 1}</div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-white">{c.name}</span>
                                  {isWinner && <span className="px-2 py-0.5 text-xs font-black bg-yellow-400 text-yellow-950 rounded uppercase">Winner</span>}
                                </div>
                                <span className="text-xs text-white/40">#{c.candidate_number || "N/A"}</span>
                              </div>
                              <div className="text-right">
                                <div className={`text-xl font-black ${isWinner ? "text-yellow-400" : "text-white"}`}>{votes}</div>
                                <div className="text-xs text-white/40">{pct}%</div>
                              </div>
                            </div>
                            {/* Progress bar */}
                            <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${pct}%` }}
                                transition={{ duration: 0.8, delay: i * 0.1 }}
                                className={`h-full rounded-full ${isWinner ? "bg-yellow-400" : "bg-indigo-500"}`}
                              />
                            </div>
                          </div>
                        </motion.div>
                      );
                    })
                  )}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
