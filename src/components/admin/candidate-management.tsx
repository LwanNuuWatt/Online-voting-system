"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Users, Trash2, Image as ImageIcon, Loader2, X, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { addCategory, addCandidate, deleteCategory, deleteCandidate } from "@/app/actions/events";

type Candidate = {
  id: string;
  name: string;
  candidate_number?: string;
  bio?: string;
  photo_url?: string;
};

type Category = {
  id: string;
  name: string;
  candidates: Candidate[];
};

export function CandidateManagement({ eventId, initialCategories = [] }: { eventId?: string; initialCategories?: Category[] }) {
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [pendingCategories, setPendingCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [addingCandidateTo, setAddingCandidateTo] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // candidate form state
  const [cName, setCName] = useState("");
  const [cNumber, setCNumber] = useState("");
  const [cBio, setCBio] = useState("");
  const [cImage, setCImage] = useState<File | null>(null);

  // Add category name to pending list
  const handleQueueCategory = () => {
    if (!newCategoryName.trim()) return;
    setPendingCategories(prev => [...prev, newCategoryName.trim()]);
    setNewCategoryName("");
  };

  // Save all queued categories at once
  const handleSaveCategories = async () => {
    if (!eventId || pendingCategories.length === 0) return;
    setLoading(true);
    const results: Category[] = [];
    for (const name of pendingCategories) {
      const { data } = await addCategory(eventId!, name);
      if (data) results.push({ id: data.id, name: data.name, candidates: [] });
    }
    setCategories(prev => [...prev, ...results]);
    setPendingCategories([]);
    setLoading(false);
  };

  const handleDeleteCategory = async (categoryId: string) => {
    setDeletingId(categoryId);
    await deleteCategory(categoryId);
    setCategories(prev => prev.filter(c => c.id !== categoryId));
    setDeletingId(null);
  };

  const handleAddCandidate = async (e: React.FormEvent, categoryId: string) => {
    e.preventDefault();
    if (!cName.trim() || !eventId) return;
    setLoading(true);
    const formData = new FormData();
    formData.append("eventId", eventId!);
    formData.append("categoryId", categoryId);
    formData.append("name", cName);
    formData.append("candidateNumber", cNumber || String(Math.floor(Math.random() * 9000) + 1000));
    formData.append("bio", cBio);
    if (cImage) formData.append("image", cImage);

    const { data } = await addCandidate(formData);
    if (data) {
      setCategories(prev => prev.map(cat => cat.id === categoryId
        ? { ...cat, candidates: [...(cat.candidates || []), { id: data.id, name: data.name, candidate_number: data.candidate_number, photo_url: data.photo_url, bio: data.bio }] }
        : cat
      ));
      setCName(""); setCNumber(""); setCBio(""); setCImage(null);
      setAddingCandidateTo(null);
    }
    setLoading(false);
  };

  const handleDeleteCandidate = async (categoryId: string, candidateId: string) => {
    setDeletingId(candidateId);
    await deleteCandidate(candidateId);
    setCategories(prev => prev.map(cat => cat.id === categoryId
      ? { ...cat, candidates: cat.candidates.filter(c => c.id !== candidateId) }
      : cat
    ));
    setDeletingId(null);
  };

  return (
    <div className="space-y-6">
      {/* Add categories */}
      <Card className="bg-white/5 backdrop-blur-xl border-white/10">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Users className="h-5 w-5 text-purple-400" /> Add Categories
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <Input
              placeholder="Category name (e.g. Best King, Best Dressed)..."
              value={newCategoryName}
              onChange={e => setNewCategoryName(e.target.value)}
              onKeyDown={e => e.key === "Enter" && (e.preventDefault(), handleQueueCategory())}
              className="bg-white/5 border-white/10 text-white placeholder:text-white/40 flex-1"
            />
            <Button onClick={handleQueueCategory} disabled={!newCategoryName.trim()} variant="secondary" className="bg-white/5 border-white/10 hover:bg-white/10">
              <Plus className="h-4 w-4 mr-1" /> Queue
            </Button>
          </div>

          {pendingCategories.length > 0 && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="space-y-2">
              <p className="text-xs text-white/50 font-medium uppercase tracking-wider">Queued ({pendingCategories.length})</p>
              <div className="flex flex-wrap gap-2">
                {pendingCategories.map((name, i) => (
                  <motion.span
                    key={i}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="flex items-center gap-1.5 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-3 py-1 rounded-full text-sm"
                  >
                    {name}
                    <button onClick={() => setPendingCategories(prev => prev.filter((_, idx) => idx !== i))} className="text-indigo-400 hover:text-white">
                      <X className="h-3 w-3" />
                    </button>
                  </motion.span>
                ))}
              </div>
              <Button onClick={handleSaveCategories} disabled={loading || !eventId} className="bg-indigo-600 hover:bg-indigo-700 text-white">
                {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
                Save All {pendingCategories.length} Categories
              </Button>
            </motion.div>
          )}
        </CardContent>
      </Card>

      {/* Categories list */}
      <AnimatePresence>
        {categories.map(category => (
          <motion.div
            key={category.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0 }}
          >
            <Card className="bg-white/5 backdrop-blur-xl border-white/10">
              <CardHeader className="flex flex-row items-center justify-between pb-4 border-b border-white/10">
                <CardTitle className="text-xl flex items-center gap-2">
                  <Users className="h-5 w-5 text-purple-400" />
                  {category.name}
                  <span className="text-sm font-normal text-white/40">({category.candidates?.length || 0} candidates)</span>
                </CardTitle>
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm" onClick={() => setAddingCandidateTo(addingCandidateTo === category.id ? null : category.id)} className="bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30 border-indigo-500/30">
                    <Plus className="h-4 w-4 mr-1" /> Add Candidate
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={deletingId === category.id}
                    onClick={() => handleDeleteCategory(category.id)}
                    className="text-red-400 hover:text-red-300 hover:bg-red-500/10 h-8 w-8 !p-0"
                  >
                    {deletingId === category.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                {/* Add candidate form */}
                <AnimatePresence>
                  {addingCandidateTo === category.id && (
                    <motion.form
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      onSubmit={e => handleAddCandidate(e, category.id)}
                      className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-4 mb-6 space-y-4"
                    >
                      <h4 className="font-semibold text-white flex items-center gap-2">
                        <Plus className="h-4 w-4 text-indigo-400" /> New Candidate
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <Input placeholder="Full Name *" value={cName} onChange={e => setCName(e.target.value)} required className="bg-black/20 border-white/10 text-white" />
                        <Input placeholder="Number / ID (e.g. #007)" value={cNumber} onChange={e => setCNumber(e.target.value)} className="bg-black/20 border-white/10 text-white" />
                        <Input placeholder="Bio / Description" value={cBio} onChange={e => setCBio(e.target.value)} className="bg-black/20 border-white/10 text-white md:col-span-2" />
                        <div className="md:col-span-2">
                          <label className="block text-xs text-white/60 mb-1.5">Photo (Optional)</label>
                          <input type="file" accept="image/*" onChange={e => setCImage(e.target.files?.[0] || null)}
                            className="text-sm text-white/80 file:mr-4 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-500/20 file:text-indigo-400 hover:file:bg-indigo-500/30"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" type="button" onClick={() => setAddingCandidateTo(null)}>Cancel</Button>
                        <Button type="submit" disabled={loading} className="bg-indigo-600 hover:bg-indigo-700 text-white">
                          {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
                          Save Candidate
                        </Button>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>

                {/* Candidate grid */}
                {!category.candidates || category.candidates.length === 0 ? (
                  <div className="text-center py-10 text-white/30 border border-dashed border-white/10 rounded-xl">
                    <Users className="h-8 w-8 mx-auto mb-2 opacity-40" />
                    <p className="text-sm">No candidates yet. Click "Add Candidate" to begin.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {category.candidates.map(candidate => (
                      <div key={candidate.id} className="group relative flex items-center gap-3 p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/8 transition-colors">
                        <div className="h-12 w-12 rounded-full bg-white/10 flex items-center justify-center overflow-hidden shrink-0 border border-white/10">
                          {candidate.photo_url
                            ? <img src={candidate.photo_url} alt={candidate.name} className="h-full w-full object-cover" />
                            : <ImageIcon className="h-5 w-5 text-white/30" />
                          }
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-white truncate text-sm">{candidate.name}</h4>
                          <p className="text-xs text-indigo-400 font-mono">#{candidate.candidate_number || 'N/A'}</p>
                          {candidate.bio && <p className="text-xs text-white/40 truncate">{candidate.bio}</p>}
                        </div>
                        <button
                          disabled={deletingId === candidate.id}
                          onClick={() => handleDeleteCandidate(category.id, candidate.id)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0 text-red-400 hover:text-red-300 p-1 rounded"
                        >
                          {deletingId === candidate.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </AnimatePresence>

      {categories.length === 0 && pendingCategories.length === 0 && (
        <div className="text-center py-16 text-white/30 border border-dashed border-white/10 rounded-2xl">
          <Users className="h-12 w-12 mx-auto mb-3 opacity-40" />
          <p>No categories yet. Add your first category above.</p>
        </div>
      )}
    </div>
  );
}
