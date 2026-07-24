"use client";

import { motion } from "framer-motion";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function SettingsPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-900 dark:text-white tracking-tight">Settings</h1>
        <p className="text-slate-500 dark:text-slate-500 dark:text-slate-400 mt-2">Manage your account and platform preferences.</p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <Card className="bg-white/50 dark:bg-white/50 dark:bg-white/5 border-slate-200 dark:border-slate-200 dark:border-white/10 backdrop-blur-md">
          <CardHeader>
            <CardTitle>Coming Soon</CardTitle>
            <CardDescription>
              Platform settings and account management features are currently under development.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="secondary" className="bg-white/10 hover:bg-white/20 border-0">
              Return to Dashboard
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
