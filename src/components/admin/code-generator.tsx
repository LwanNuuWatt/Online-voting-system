"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Key, RefreshCw, Printer, Sparkles, Download, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { generateVotingCodes } from "@/app/actions/events";
import { QRCodeSVG } from "qrcode.react";

type CodeObj = { code: string; eventId: string };

export function CodeGenerator({ eventId }: { eventId?: string }) {
  const [amount, setAmount] = useState("50");
  const [isGenerating, setIsGenerating] = useState(false);
  const [codes, setCodes] = useState<CodeObj[]>([]);
  const [error, setError] = useState("");
  const printRef = useRef<HTMLDivElement>(null);

  const handleGenerate = async () => {
    if (!eventId) return;
    setIsGenerating(true);
    setError("");
    const numCodes = parseInt(amount) || 0;
    const { data, error: err } = await generateVotingCodes(eventId, numCodes);
    if (data) {
      setCodes(data.map((c: string) => ({ code: c, eventId: eventId! })));
    } else {
      setError(err || "Unknown error");
    }
    setIsGenerating(false);
  };

  const handleExportPDF = async () => {
    if (!printRef.current || codes.length === 0) return;

    const { default: jsPDF } = await import("jspdf");
    const { default: html2canvas } = await import("html2canvas");

    const canvas = await html2canvas(printRef.current, {
      backgroundColor: "#ffffff",
      scale: 2,
      useCORS: true,
    });

    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const imgWidth = pageWidth - 20;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 10;

    pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);
    heightLeft -= pageHeight - 20;

    while (heightLeft > 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, "PNG", 10, position + 10, imgWidth, imgHeight);
      heightLeft -= pageHeight - 20;
    }

    pdf.save(`voting-codes-${eventId!.slice(0, 8)}.pdf`);

  };

  const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";

  return (
    <div className="space-y-6">
      <Card className="bg-white/5 backdrop-blur-xl border-white/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="h-5 w-5 text-purple-400" /> Generate Voting Codes
          </CardTitle>
          <CardDescription className="text-white/60">
            Each code is a unique, 6-digit one-time-use entry pass paired with a QR code.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 items-end">
            <div className="space-y-2 flex-1 max-w-xs">
              <label className="text-sm font-medium text-white/80">Number of Codes</label>
              <Input
                type="number" min="1" max="1000" value={amount}
                onChange={e => setAmount(e.target.value)}
                className="bg-white/5 border-white/10 text-white"
              />
            </div>
            <Button
              onClick={handleGenerate}
              disabled={isGenerating || !eventId}
              className="bg-indigo-600 hover:bg-indigo-700 text-white min-w-[140px]"
            >
              {isGenerating
                ? <><RefreshCw className="h-4 w-4 mr-2 animate-spin" /> Generating...</>
                : <><Sparkles className="h-4 w-4 mr-2" /> Generate</>
              }
            </Button>
          </div>

          {error && (
            <div className="mt-4 flex items-center gap-2 text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">
              <AlertCircle className="h-4 w-4 shrink-0" /> {error}
            </div>
          )}
        </CardContent>
      </Card>

      <AnimatePresence>
        {codes.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="bg-white/5 backdrop-blur-xl border-white/10">
              <CardHeader className="flex flex-row items-center justify-between pb-4 border-b border-white/10">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-400" /> {codes.length} Codes Ready
                  </CardTitle>
                  <CardDescription className="text-white/60 mt-1">
                    Ready for distribution. Export as PDF to print.
                  </CardDescription>
                </div>
                <Button onClick={handleExportPDF} className="bg-green-600 hover:bg-green-700 text-white">
                  <Download className="mr-2 h-4 w-4" /> Export PDF
                </Button>
              </CardHeader>
              <CardContent className="pt-6">
                {/* Screen preview */}
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 max-h-96 overflow-y-auto custom-scrollbar pr-2">
                  {codes.map((c, i) => {
                    const url = `${origin}/vote/${c.eventId}?code=${c.code}`;
                    return (
                      <div key={i} className="flex flex-col items-center p-3 rounded-xl bg-white/5 border border-white/10 gap-2 hover:bg-white/10 transition-colors">
                        <div className="bg-white p-1.5 rounded-lg">
                          <QRCodeSVG value={url} size={64} />
                        </div>
                        <span className="font-mono text-xs tracking-widest font-bold text-white">{c.code}</span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Hidden printable PDF layout */}
            <div className="sr-only">
              <div ref={printRef} style={{ backgroundColor: "white", padding: "16px", fontFamily: "monospace" }}>
                <h1 style={{ textAlign: "center", fontSize: "20px", fontWeight: "bold", marginBottom: "8px", color: "#1e1b4b" }}>VotePulse — Voting Codes</h1>
                <p style={{ textAlign: "center", fontSize: "12px", color: "#6b7280", marginBottom: "24px" }}>One-time use. Scan QR or enter code at the voting terminal.</p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px" }}>
                  {codes.map((c, i) => {
                    const url = `${origin}/vote/${c.eventId}?code=${c.code}`;
                    return (
                      <div key={i} style={{ border: "1px solid #e5e7eb", borderRadius: "8px", padding: "12px", display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", pageBreakInside: "avoid" }}>
                        <QRCodeSVG value={url} size={90} />
                        <div style={{ fontSize: "18px", fontWeight: "bold", letterSpacing: "0.2em", color: "#1e1b4b" }}>{c.code}</div>
                        <div style={{ fontSize: "9px", color: "#9ca3af", textAlign: "center" }}>votepulse.app/vote</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
