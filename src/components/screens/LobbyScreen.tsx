import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Play, Gift, Loader2 } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { auth } from '../../firebase';

interface LobbyScreenProps {
  onPlay: (gameId: string) => void;
  onSpin: () => void;
  playerLevel: number;
}

const GAMES = [
  { id: 'ludo', name: 'LUDO', color: 'bg-red-500', icon: '🎲', unlockedLevel: 1 },
  { id: 'chess', name: 'CHESS', color: 'bg-gray-800', icon: '♟️', unlockedLevel: 1 },
  { id: 'snakes', name: 'SNAKES & LADDERS', color: 'bg-green-500', icon: '🐍', unlockedLevel: 2 },
  { id: 'knife', name: 'CRAZY KNIFE', color: 'bg-orange-500', icon: '🗡️', unlockedLevel: 3 },
  { id: 'water', name: 'WATER SORT', color: 'bg-blue-400', icon: '🧪', unlockedLevel: 4 },
  { id: 'carrom', name: 'CARROM', color: 'bg-yellow-700', icon: '🎯', unlockedLevel: 5 },
  { id: 'hockey', name: 'AIR HOCKEY', color: 'bg-cyan-500', icon: '🏒', unlockedLevel: 6 },
];

export default function LobbyScreen({ onPlay, onSpin, playerLevel }: LobbyScreenProps) {
  const [clickCount, setClickCount] = useState(0);

  const handleTitleClick = async () => {
    const newCount = clickCount + 1;
    setClickCount(newCount);
    
    if (newCount === 7) {
      setClickCount(0);
      try {
        const uid = auth.currentUser?.uid;
        if (!uid) return;
        
        const userRef = doc(db, 'users', uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          const data = userSnap.data();
          await updateDoc(userRef, {
            coins: (data.coins || 0) + 1000,
            level: (data.level || 1) + 3
          });
          alert("🎉 SECRET TRICK UNLOCKED! +1000 Coins & +3 Levels! 🎉");
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users`);
      }
    }
    
    // Reset click count after 2 seconds of inactivity
    setTimeout(() => {
      setClickCount(c => c > 0 ? c - 1 : 0);
    }, 2000);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="h-full flex flex-col p-4 overflow-y-auto pb-24"
    >
      {/* Logo Area */}
      <div className="flex flex-col items-center justify-center py-6 relative">
        <motion.div 
          animate={{ y: [0, -10, 0] }}
          transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
          className="text-center cursor-pointer"
          onClick={handleTitleClick}
        >
          <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-blue-300 to-blue-600 filter drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)] leading-none tracking-tighter">
            GALAXY
          </h1>
          <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-300 to-yellow-600 filter drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)] leading-none -mt-2">
            PUZZLE HOUSE
          </h2>
        </motion.div>
      </div>

      {/* Games Grid */}
      <div className="grid grid-cols-2 gap-3 mt-4">
        {GAMES.map((game, index) => {
          const isUnlocked = playerLevel >= game.unlockedLevel;
          
          return (
            <motion.button
              key={game.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={isUnlocked ? { scale: 1.05 } : {}}
              whileTap={isUnlocked ? { scale: 0.95 } : {}}
              transition={{ delay: index * 0.1 }}
              onClick={() => isUnlocked && onPlay(game.id)}
              className={`relative w-full aspect-square rounded-2xl border-4 ${isUnlocked ? 'border-yellow-500 bg-gradient-to-br from-yellow-400 to-orange-500 btn-glow-yellow' : 'border-gray-600 bg-gray-800 opacity-80'} flex flex-col items-center justify-center overflow-hidden group`}
            >
              {/* Game Icon/Color Block */}
              <div className={`absolute inset-0 ${game.color} opacity-20`} />
              
              <div className="text-5xl mb-2 z-10 drop-shadow-lg">
                {game.icon}
              </div>
              
              {/* Game Info */}
              <div className="z-10 px-2 text-center">
                <h3 className="text-sm font-black text-white text-shadow-glow tracking-wide leading-tight">{game.name}</h3>
                {!isUnlocked && (
                  <p className="text-[10px] text-gray-200 font-bold mt-1 bg-black/50 px-2 py-0.5 rounded-full inline-block">Lv {game.unlockedLevel}</p>
                )}
              </div>

              {/* Play Icon Overlay */}
              {isUnlocked && (
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 flex items-center justify-center transition-colors opacity-0 group-hover:opacity-100">
                  <div className="w-12 h-12 rounded-full bg-white/30 flex items-center justify-center backdrop-blur-sm">
                    <Play className="w-6 h-6 text-white fill-white ml-1" />
                  </div>
                </div>
              )}
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}
