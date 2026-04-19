import React from 'react';
import { motion } from 'motion/react';
import { Play, RotateCcw, Video } from 'lucide-react';

interface GameOverScreenProps {
  score: number;
  bestScore: number;
  onContinue: () => void;
  onHome: () => void;
}

export default function GameOverScreen({ score, bestScore, onContinue, onHome }: GameOverScreenProps) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-6"
    >
      <motion.h2 
        initial={{ scale: 0.5, y: -50 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", bounce: 0.5 }}
        className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-300 to-orange-500 filter drop-shadow-[0_0_10px_rgba(245,158,11,0.8)] mb-12"
      >
        GAME OVER
      </motion.h2>

      <motion.div 
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="w-full max-w-xs bg-card-bg border-2 border-card-border rounded-3xl p-8 flex flex-col items-center mb-8 shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-blue-400 to-transparent opacity-50" />
        
        <span className="text-blue-200 font-bold uppercase tracking-widest text-sm mb-2">Score</span>
        <span className="text-6xl font-black text-white mb-6">{score}</span>
        
        <span className="text-blue-200/70 font-bold uppercase tracking-widest text-xs mb-1">Best Score</span>
        <span className="text-2xl font-bold text-white/80">{bestScore}</span>
      </motion.div>

      <div className="flex flex-col gap-4 w-full max-w-xs">
        <button 
          onClick={onContinue}
          className="w-full py-4 rounded-full bg-gradient-to-b from-yellow-400 to-orange-500 btn-glow-yellow flex items-center justify-center gap-2 text-yellow-900 font-black text-lg"
        >
          <Play className="w-6 h-6 fill-current" /> CONTINUE?
        </button>
        
        <button 
          onClick={onHome}
          className="w-full py-4 rounded-full bg-gradient-to-b from-blue-400 to-blue-600 btn-glow-blue flex items-center justify-center gap-2 text-white font-black text-lg"
        >
          <RotateCcw className="w-6 h-6" /> PLAY AGAIN
        </button>
      </div>

      <div className="mt-8 flex gap-4">
        <button className="bg-white/10 hover:bg-white/20 px-6 py-3 rounded-xl flex items-center gap-2 transition-colors border border-white/10">
          <Video className="w-5 h-5 text-blue-300" />
          <span className="text-white font-bold text-sm">Watch Ad for 50 <span className="text-yellow-400">C</span></span>
        </button>
      </div>
    </motion.div>
  );
}
