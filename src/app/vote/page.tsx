"use client";

import { useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, KeyRound, QrCode, Camera, X, AlertCircle } from "lucide-react";
import { validateVotingCode } from "@/app/actions/voting";

type Tab = "code" | "qr";

export default function VoteAccessPage() {
  const [tab, setTab] = useState<Tab>("code");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [scanning, setScanning] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const router = useRouter();

  const submitCode = async (codeValue: string) => {
    setLoading(true);
    setError("");
    const res = await validateVotingCode(codeValue);
    if (res.error) {
      setError(res.error);
      setLoading(false);
    } else if (res.data) {
      router.push(`/vote/${res.data.eventId}?code=${codeValue}`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length !== 6) return;
    await submitCode(code);
  };

  const startScanner = useCallback(async () => {
    setScanning(true);
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }

      const { BrowserQRCodeReader } = await import("@zxing/browser");
      const codeReader = new BrowserQRCodeReader();

      codeReader.decodeFromVideoElement(videoRef.current!, async (result, err) => {
        if (result) {
          const text = result.getText();
          // Extract code from URL like /vote/[id]?code=123456
          const match = text.match(/[?&]code=(\d{6})/);
          const extractedCode = match ? match[1] : text;
          stopScanner();
          await submitCode(extractedCode);
        }
      });
    } catch (err) {
      setError("Could not access camera. Please allow camera access or use the code tab.");
      setScanning(false);
    }
  }, []);

  const stopScanner = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    setScanning(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
      {/* Background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[100px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative w-full max-w-md bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-8 pt-8 pb-6 text-center">
          <div className="w-16 h-16 bg-indigo-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-indigo-500/30">
            <KeyRound className="w-8 h-8 text-indigo-400" />
          </div>
          <h1 className="text-2xl font-black text-white">Enter Your Code</h1>
          <p className="text-slate-400 text-sm mt-1">Use your 6-digit voting code or scan your QR pass</p>
        </div>

        {/* Tab switcher */}
        <div className="px-8 mb-6">
          <div className="flex bg-white/5 rounded-xl p-1 border border-white/10">
            {(["code", "qr"] as Tab[]).map(t => (
              <button
                key={t}
                onClick={() => { setTab(t); setError(""); if (scanning) stopScanner(); }}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                  tab === t ? "bg-indigo-600 text-white shadow-lg" : "text-slate-400 hover:text-white"
                }`}
              >
                {t === "code" ? <><KeyRound className="w-4 h-4" /> Enter Code</> : <><QrCode className="w-4 h-4" /> Scan QR</>}
              </button>
            ))}
          </div>
        </div>

        {/* Tab content */}
        <div className="px-8 pb-8">
          <AnimatePresence mode="wait">
            {tab === "code" ? (
              <motion.form key="code" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }}
                onSubmit={handleSubmit} className="space-y-5">
                <input
                  type="text"
                  inputMode="numeric"
                  value={code}
                  onChange={e => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="000000"
                  className={`w-full text-center text-5xl tracking-[0.5em] font-black bg-white/5 border-2 rounded-2xl py-5 text-white focus:outline-none transition-all placeholder:text-white/15 ${
                    error ? "border-red-500/60" : "border-white/10 focus:border-indigo-500"
                  }`}
                />
                {error && (
                  <div className="flex items-center gap-2 text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
                    <AlertCircle className="w-4 h-4 shrink-0" /> {error}
                  </div>
                )}
                <motion.button
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={code.length !== 6 || loading}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-4 font-bold text-lg disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all"
                >
                  {loading
                    ? <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full" />
                    : <><span>Continue</span> <ArrowRight className="w-5 h-5" /></>
                  }
                </motion.button>
              </motion.form>
            ) : (
              <motion.div key="qr" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-4">
                <div className="relative bg-black rounded-2xl overflow-hidden aspect-square border border-white/10">
                  <video ref={videoRef} className="w-full h-full object-cover" muted playsInline />
                  {!scanning && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/60 flex-col gap-3">
                      <Camera className="w-12 h-12 text-white/40" />
                      <p className="text-white/60 text-sm text-center px-4">Click below to start scanning your QR code</p>
                    </div>
                  )}
                  {scanning && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="w-48 h-48 border-2 border-indigo-400 rounded-xl" />
                    </div>
                  )}
                </div>

                {error && (
                  <div className="flex items-center gap-2 text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
                    <AlertCircle className="w-4 h-4 shrink-0" /> {error}
                  </div>
                )}

                {!scanning ? (
                  <button onClick={startScanner}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-4 font-bold flex items-center justify-center gap-2 transition-all">
                    <Camera className="w-5 h-5" /> Start Camera
                  </button>
                ) : (
                  <button onClick={stopScanner}
                    className="w-full bg-white/10 hover:bg-white/15 text-white rounded-xl py-4 font-bold flex items-center justify-center gap-2 transition-all border border-white/10">
                    <X className="w-5 h-5" /> Stop Scanning
                  </button>
                )}

                {loading && (
                  <div className="flex items-center justify-center gap-2 text-indigo-400 py-2">
                    <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} className="w-5 h-5 border-2 border-indigo-400/30 border-t-indigo-400 rounded-full" />
                    Validating code...
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
