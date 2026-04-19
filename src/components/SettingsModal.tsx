import React from 'react';
import { motion } from 'motion/react';
import { X, Volume2, VolumeX } from 'lucide-react';

interface SettingsModalProps {
  soundEnabled: boolean;
  setSoundEnabled: (val: boolean) => void;
  onClose: () => void;
}

export default function SettingsModal({ soundEnabled, setSoundEnabled, onClose }: SettingsModalProps) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-[200] bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center p-6"
    >
      <div className="bg-card-bg border-2 border-card-border rounded-3xl p-6 w-full max-w-sm relative shadow-2xl">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 bg-white/10 rounded-full flex items-center justify-center text-white"
        >
          <X className="w-5 h-5" />
        </button>
        <h2 className="text-2xl font-black text-white text-shadow-glow mb-6 text-center">SETTINGS</h2>
        
        <div className="flex items-center justify-between bg-black/30 p-4 rounded-xl border border-white/10">
          <div className="flex items-center gap-3">
            {soundEnabled ? <Volume2 className="text-blue-400" /> : <VolumeX className="text-red-400" />}
            <span className="text-white font-bold">Sound Effects</span>
          </div>
          <button 
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`w-14 h-8 rounded-full p-1 transition-colors ${soundEnabled ? 'bg-blue-500' : 'bg-gray-600'}`}
          >
            <motion.div 
              className="w-6 h-6 bg-white rounded-full shadow-md"
              animate={{ x: soundEnabled ? 24 : 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
            />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
