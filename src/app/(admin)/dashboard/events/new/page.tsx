"use client";

import { motion } from "framer-motion";
import { ArrowLeft, CheckCircle2, UploadCloud, Calendar as CalendarIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createEvent } from "@/app/actions/events";

export default function NewEventPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  
  const TEMPLATES = [
    { name: "Custom", categories: [] },
    { name: "King & Queen Selection", categories: ["King", "Queen", "1st Runner Up King", "1st Runner Up Queen", "Mr. Popular", "Ms. Popular"] },
    { name: "Fresher Welcome", categories: ["Fresher Prince", "Fresher Princess", "Best Talent"] }
  ];
  const [selectedTemplate, setSelectedTemplate] = useState("King & Queen Selection");
  const [selectedCategories, setSelectedCategories] = useState<string[]>(TEMPLATES[1].categories);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError("Image size must be less than 5MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTemplateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const templateName = e.target.value;
    setSelectedTemplate(templateName);
    const tmpl = TEMPLATES.find(t => t.name === templateName);
    if (tmpl) {
      setSelectedCategories([...tmpl.categories]);
    }
  };

  const toggleCategory = (cat: string) => {
    setSelectedCategories(prev => 
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    formData.append("categories", JSON.stringify(selectedCategories));
    
    const { data, error: submitError } = await createEvent(formData);

    if (submitError) {
      setError(submitError);
      setLoading(false);
    } else if (data && data.id) {
      router.push(`/dashboard/events/${data.id}`);
    } else {
      router.push("/dashboard/events");
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-12">
      <div>
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <Link href="/dashboard/events" className="inline-flex items-center text-sm text-slate-500 dark:text-slate-500 dark:text-slate-400 hover:text-indigo-400 transition-colors mb-4">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Events
          </Link>
        </motion.div>
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-900 dark:text-white"
        >
          Create New Event
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-slate-500 dark:text-slate-500 dark:text-slate-400 mt-1"
        >
          Set up a new voting event by filling out the details below.
        </motion.p>
      </div>

      <motion.form 
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white/50 dark:bg-white/50 dark:bg-white/5 backdrop-blur-xl border border-slate-200 dark:border-slate-200 dark:border-white/10 rounded-3xl p-6 sm:p-10 shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none translate-x-1/2 -translate-y-1/2" />
        
        <div className="space-y-8 relative z-10">
          {error && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
            </div>
          )}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-600 dark:text-slate-600 dark:text-slate-300">Event Banner (Optional)</label>
            <div className="relative border-2 border-dashed border-slate-200 dark:border-slate-200 dark:border-white/10 rounded-2xl h-48 flex flex-col items-center justify-center bg-black/20 hover:bg-black/30 transition-colors group cursor-pointer overflow-hidden">
              <input 
                type="file" 
                name="banner" 
                accept="image/*"
                onChange={handleImageChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
              />
              {previewImage ? (
                <img src={previewImage} alt="Preview" className="absolute inset-0 w-full h-full object-cover" />
              ) : (
                <>
                  <div className="p-4 bg-white/50 dark:bg-white/50 dark:bg-white/5 rounded-full mb-3 group-hover:scale-110 transition-transform">
                    <UploadCloud className="w-8 h-8 text-indigo-400" />
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-600 dark:text-slate-300 font-medium">Click to upload or drag and drop</p>
                  <p className="text-xs text-slate-500 mt-1">SVG, PNG, JPG or GIF (max. 5MB)</p>
                </>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8">
            <div className="space-y-3">
              <label className="block text-sm font-medium text-slate-600 dark:text-slate-600 dark:text-slate-300">Event Title</label>
              <Input 
                name="title"
                required
                placeholder="e.g. Student Council Election 2024" 
                className="bg-black/20 border-slate-200 dark:border-slate-200 dark:border-white/10 text-slate-900 dark:text-slate-900 dark:text-white placeholder-slate-500 h-12 rounded-xl focus-visible:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
            <div className="space-y-3">
              <label className="block text-sm font-medium text-slate-600 dark:text-slate-600 dark:text-slate-300">Start Date</label>
              <div className="relative">
                <Input 
                  name="startDate"
                  type="datetime-local"
                  required
                  className="bg-black/20 border-slate-200 dark:border-slate-200 dark:border-white/10 text-slate-900 dark:text-slate-900 dark:text-white h-12 rounded-xl focus-visible:ring-indigo-500 block w-full pl-4"
                />
              </div>
            </div>
            <div className="space-y-3">
              <label className="block text-sm font-medium text-slate-600 dark:text-slate-600 dark:text-slate-300">End Date</label>
              <div className="relative">
                <Input 
                  name="endDate"
                  type="datetime-local"
                  required
                  className="bg-black/20 border-slate-200 dark:border-slate-200 dark:border-white/10 text-slate-900 dark:text-slate-900 dark:text-white h-12 rounded-xl focus-visible:ring-indigo-500 block w-full pl-4"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-600 dark:text-slate-600 dark:text-slate-300">Description</label>
            <textarea 
              name="description"
              rows={4}
              placeholder="Describe the purpose of this event..."
              className="w-full bg-black/20 border border-slate-200 dark:border-slate-200 dark:border-white/10 text-slate-900 dark:text-slate-900 dark:text-white rounded-xl p-4 outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none placeholder-slate-500"
            />
          </div>

          <div className="space-y-3 pt-4 border-t border-white/5">
            <label className="block text-sm font-medium text-slate-600 dark:text-slate-600 dark:text-slate-300 mb-2">Event Template</label>
            <p className="text-xs text-slate-500 mb-4">Select a template to auto-populate categories, or choose Custom to start from scratch.</p>
            <select 
              value={selectedTemplate}
              onChange={handleTemplateChange}
              className="w-full bg-black/20 border border-slate-200 dark:border-slate-200 dark:border-white/10 text-slate-900 dark:text-slate-900 dark:text-white rounded-xl h-12 px-4 outline-none focus:ring-2 focus:ring-indigo-500/50"
            >
              {TEMPLATES.map(t => (
                <option key={t.name} value={t.name} className="bg-slate-800 text-white">{t.name}</option>
              ))}
            </select>
            
            {selectedTemplate !== "Custom" && (
              <div className="mt-4">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-2">Categories included in this template:</p>
                <div className="flex flex-wrap gap-2">
                  {selectedCategories.map(cat => (
                     <span key={cat} className="px-3 py-1 rounded-full text-xs font-medium bg-indigo-500/20 border border-indigo-500/50 text-indigo-700 dark:text-indigo-300">
                       {cat}
                     </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="pt-6 border-t border-slate-200 dark:border-slate-200 dark:border-white/10 flex justify-end gap-4">
            <Link href="/dashboard/events">
              <Button type="button" variant="ghost" className="text-slate-900 dark:text-slate-900 dark:text-white hover:bg-white/50 dark:bg-white/50 dark:bg-white/5 h-12 px-6 rounded-xl">
                Cancel
              </Button>
            </Link>
            <Button 
              type="submit" 
              disabled={loading}
              className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-slate-900 dark:text-slate-900 dark:text-white h-12 px-8 rounded-xl shadow-lg shadow-indigo-500/25 border-none flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              {loading ? "Creating..." : "Create Event"}
            </Button>
          </div>
        </div>
      </motion.form>
    </div>
  );
}
