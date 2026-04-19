import React from 'react';
import { motion } from 'motion/react';
import { Check } from 'lucide-react';

interface InventoryScreenProps {
  activeTheme: string;
  onSelectTheme: (theme: string) => void;
}

const THEMES = [
  { id: 'Classic', name: 'Classic', color: 'bg-blue-600', unlocked: true },
  { id: 'Snow', name: 'Snow', color: 'bg-cyan-200', unlocked: true },
  { id: 'Neon', name: 'Neon', color: 'bg-purple-600', unlocked: false, levelReq: 10 },
  { id: 'Fire', name: 'Fire', color: 'bg-red-600', unlocked: false, levelReq: 15 },
];

export default function InventoryScreen({ activeTheme, onSelectTheme }: InventoryScreenProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="h-full flex flex-col p-6 overflow-y-auto pb-24"
    >
      <div className="flex justify-center mb-6">
        <div className="bg-card-bg border-2 border-card-border rounded-full flex p-1">
          <button className="px-6 py-2 rounded-full bg-blue-500 text-white font-bold text-sm shadow-md">Background</button>
          <button className="px-6 py-2 rounded-full text-blue-200 font-bold text-sm">Block Skin</button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {THEMES.map((theme) => {
          const isActive = activeTheme === theme.id;
          const isUnlocked = theme.unlocked;
          
          return (
            <motion.button
              key={theme.id}
              whileHover={!isActive && isUnlocked ? { scale: 1.05 } : {}}
              whileTap={isUnlocked ? { scale: 0.95 } : {}}
              onClick={() => isUnlocked && onSelectTheme(theme.id)}
              className={`relative aspect-[3/4] rounded-2xl border-4 overflow-hidden ${isActive ? 'border-green-400 shadow-[0_0_15px_rgba(74,222,128,0.5)]' : 'border-card-border'} ${!isUnlocked ? 'opacity-70' : ''}`}
            >
              {/* Theme Preview Background */}
              <div className={`absolute inset-0 ${theme.color} opacity-50`} />
              
              {/* Mock Game Board Preview */}
              <div className="absolute inset-4 bg-black/40 rounded-xl border border-white/10 p-2 flex flex-col gap-1">
                <div className="flex gap-1 justify-center"><div className="w-4 h-4 bg-red-500 rounded-sm"/><div className="w-4 h-4 bg-red-500 rounded-sm"/></div>
                <div className="flex gap-1 justify-center"><div className="w-4 h-4 bg-blue-500 rounded-sm"/><div className="w-4 h-4 bg-green-500 rounded-sm"/></div>
              </div>

              {/* Status Overlay */}
              <div className="absolute inset-0 flex flex-col items-center justify-end pb-4 bg-gradient-to-t from-black/80 to-transparent">
                {isActive ? (
                  <div className="bg-green-500 text-white text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-1 border border-green-300">
                    <Check className="w-3 h-3" /> ACTIVE
                  </div>
                ) : theme.unlocked ? (
                  <span className="text-white font-bold text-sm">{theme.name}</span>
                ) : (
                  <div className="text-center">
                    <div className="text-white font-bold text-sm mb-1">Unlock</div>
                    <div className="text-yellow-400 text-xs font-bold">Level {theme.levelReq}</div>
                  </div>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}
