"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import Image from "next/image";

interface Candidate {
  id: string;
  name: string;
  number: string;
  imageUrl?: string;
  description?: string;
}

interface CandidateCardProps {
  candidate: Candidate;
  isSelected: boolean;
  onSelect: () => void;
}

export function CandidateCard({ candidate, isSelected, onSelect }: CandidateCardProps) {
  return (
    <motion.div
      whileTap={{ scale: 0.96 }}
      onClick={onSelect}
      className={`relative cursor-pointer rounded-2xl overflow-hidden transition-all duration-300 border-2 bg-white ${
        isSelected ? "border-indigo-600 shadow-lg shadow-indigo-100" : "border-gray-100 shadow-sm hover:border-gray-200 hover:shadow-md"
      }`}
    >
      {/* Selected Indicator */}
      <div className={`absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${
        isSelected ? "bg-indigo-600 scale-100 opacity-100" : "bg-black/20 backdrop-blur-md scale-90 opacity-0"
      }`}>
        <Check className="w-5 h-5 text-white" />
      </div>

      {/* Image Area */}
      <div className="relative aspect-[3/4] w-full bg-gray-100 overflow-hidden">
        {candidate.imageUrl ? (
          <img
            src={candidate.imageUrl}
            alt={candidate.name}
            className={`object-cover w-full h-full transition-transform duration-700 ${isSelected ? "scale-105" : "scale-100"}`}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-50 text-gray-300">
            No Photo
          </div>
        )}
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        
        {/* Number Badge */}
        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-lg text-xs font-bold text-gray-900 shadow-sm">
          {candidate.number}
        </div>

        {/* Info */}
        <div className="absolute bottom-0 left-0 w-full p-4">
          <h3 className="text-white font-bold text-lg leading-tight mb-1">{candidate.name}</h3>
          {candidate.description && (
            <p className="text-white/80 text-xs line-clamp-2">{candidate.description}</p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
