"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, Send, Sparkles, Loader2, CheckCircle2, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { sendNotification, generateNotificationMessage } from "@/app/actions/events";

type SentMessage = { id: string; message: string; time: string };

export function NotificationSender({ eventId }: { eventId: string }) {
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [history, setHistory] = useState<SentMessage[]>([]);
  const [error, setError] = useState("");

  const handleSend = async () => {
    if (!message.trim()) return;
    setSending(true);
    setError("");
    const { success, error: err } = await sendNotification(eventId, message);
    if (success) {
      setHistory(prev => [{ id: Date.now().toString(), message, time: new Date().toLocaleTimeString() }, ...prev]);
      setMessage("");
      setSent(true);
      setTimeout(() => setSent(false), 3000);
    } else {
      setError(err || "Failed to send");
    }
    setSending(false);
  };

  const handleAISuggest = async () => {
    setAiLoading(true);
    setError("");
    const { data, error: err } = await generateNotificationMessage(eventId);
    if (data) {
      setMessage(data);
    } else {
      setError(err || "AI generation failed");
    }
    setAiLoading(false);
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white/5 backdrop-blur-xl border-white/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-yellow-400" /> Send Announcement
          </CardTitle>
          <CardDescription className="text-white/60">
            Messages appear as live chat bubbles on voters' screens instantly.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <textarea
              value={message}
              onChange={e => setMessage(e.target.value)}
              placeholder="Type your message to voters..."
              rows={3}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/30 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all"
            />
            <div className="absolute bottom-3 right-3 text-xs text-white/30">{message.length}/280</div>
          </div>

          {error && (
            <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 px-3 py-2 rounded-lg">{error}</p>
          )}

          <div className="flex gap-3">
            <Button
              type="button"
              onClick={handleAISuggest}
              disabled={aiLoading}
              variant="secondary"
              className="bg-purple-500/20 text-purple-300 border-purple-500/30 hover:bg-purple-500/30"
            >
              {aiLoading
                ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> AI Thinking...</>
                : <><Sparkles className="h-4 w-4 mr-2" /> AI Suggest</>
              }
            </Button>
            <Button
              onClick={handleSend}
              disabled={!message.trim() || sending}
              className="bg-indigo-600 hover:bg-indigo-700 text-white flex-1"
            >
              {sending
                ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Sending...</>
                : sent
                  ? <><CheckCircle2 className="h-4 w-4 mr-2" /> Sent!</>
                  : <><Send className="h-4 w-4 mr-2" /> Send to All Voters</>
              }
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Sent History */}
      {history.length > 0 && (
        <Card className="bg-white/5 backdrop-blur-xl border-white/10">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-slate-400" /> Sent This Session
            </CardTitle>
          </CardHeader>
          <CardContent>
            <AnimatePresence>
              <div className="space-y-3">
                {history.map(item => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/10"
                  >
                    <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center shrink-0 mt-0.5">
                      <Bell className="h-4 w-4 text-indigo-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white">{item.message}</p>
                      <p className="text-xs text-white/40 mt-1">{item.time}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </AnimatePresence>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
