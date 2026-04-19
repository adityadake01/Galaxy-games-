import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Gift, X } from 'lucide-react';
import { PlayerState } from '../types';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { doc, updateDoc } from 'firebase/firestore';

interface DailyRewardModalProps {
  playerState: PlayerState;
  onClose: () => void;
}

const REWARDS = [
  { day: 1, type: 'coins', amount: 100 },
  { day: 2, type: 'coins', amount: 200 },
  { day: 3, type: 'powerup', name: 'Score Shield' },
  { day: 4, type: 'coins', amount: 400 },
  { day: 5, type: 'coins', amount: 500 },
  { day: 6, type: 'powerup', name: 'Coin Booster' },
  { day: 7, type: 'theme', name: 'Mystery Theme' },
];

export default function DailyRewardModal({ playerState, onClose }: DailyRewardModalProps) {
  const [claiming, setClaiming] = useState(false);
  
  const today = new Date().toISOString().split('T')[0];
  const hasClaimedToday = playerState.lastDailyRewardDate === today;
  const currentStreak = playerState.dailyRewardStreak % 7;

  const handleClaim = async () => {
    if (claiming || hasClaimedToday) return;
    setClaiming(true);

    const reward = REWARDS[currentStreak];
    const updates: any = {
      lastDailyRewardDate: today,
      dailyRewardStreak: playerState.dailyRewardStreak + 1
    };

    if (reward.type === 'coins') {
      updates.coins = playerState.coins + reward.amount;
    }

    try {
      await updateDoc(doc(db, 'users', playerState.uid), updates);
      alert(`Claimed Day ${currentStreak + 1} Reward!`);
      // Don't close automatically so they can see it's claimed
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${playerState.uid}`);
      setClaiming(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-[100] bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center p-6"
    >
      <div className="bg-card-bg border-2 border-card-border rounded-3xl p-6 w-full max-w-sm relative shadow-2xl">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 bg-white/10 rounded-full flex items-center justify-center text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center mb-6">
          <div className="w-16 h-16 bg-yellow-500 rounded-full flex items-center justify-center mb-2 shadow-[0_0_15px_rgba(234,179,8,0.5)]">
            <Gift className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-black text-white text-shadow-glow text-center">DAILY REWARD</h2>
          <p className="text-blue-200 text-sm font-bold">Come back every day for better rewards!</p>
        </div>

        <div className="grid grid-cols-4 gap-2 mb-6">
          {REWARDS.map((reward, idx) => {
            const isToday = idx === currentStreak;
            const isClaimed = idx < currentStreak;
            
            return (
              <div 
                key={idx} 
                className={`flex flex-col items-center justify-center p-2 rounded-xl border-2 ${
                  isToday ? 'border-yellow-400 bg-yellow-500/20 shadow-[0_0_10px_rgba(250,204,21,0.3)]' : 
                  isClaimed ? 'border-green-500/50 bg-green-500/10 opacity-50' : 
                  'border-white/10 bg-black/20 opacity-50'
                } ${idx === 6 ? 'col-span-2' : ''}`}
              >
                <span className="text-[10px] font-bold text-white/70 mb-1">Day {reward.day}</span>
                {reward.type === 'coins' ? (
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-yellow-400 rounded-full flex items-center justify-center">
                      <span className="text-yellow-900 text-[6px] font-black">C</span>
                    </div>
                    <span className="text-white font-bold text-xs">{reward.amount}</span>
                  </div>
                ) : (
                  <span className="text-white font-bold text-[10px] text-center leading-tight">{reward.name}</span>
                )}
              </div>
            );
          })}
        </div>

        <button 
          onClick={handleClaim}
          disabled={claiming || hasClaimedToday}
          className={`w-full py-4 rounded-full font-black text-lg ${
            hasClaimedToday 
              ? 'bg-gray-600 text-gray-400' 
              : 'bg-gradient-to-b from-yellow-400 to-orange-500 btn-glow-yellow text-yellow-900'
          }`}
        >
          {hasClaimedToday ? 'COME BACK TOMORROW' : claiming ? 'CLAIMING...' : 'CLAIM REWARD'}
        </button>
      </div>
    </motion.div>
  );
}
