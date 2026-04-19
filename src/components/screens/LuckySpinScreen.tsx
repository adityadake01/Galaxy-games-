import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, AlertCircle } from 'lucide-react';
import { PlayerState } from '../types';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { doc, updateDoc } from 'firebase/firestore';

interface LuckySpinScreenProps {
  playerState: PlayerState;
  onClose: () => void;
}

export default function LuckySpinScreen({ playerState, onClose }: LuckySpinScreenProps) {
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);

  const today = new Date().toISOString().split('T')[0];
  const hasSpunToday = playerState.lastSpinDate === today;
  const spinsLeft = hasSpunToday ? Math.max(0, 3 - playerState.spinsToday) : 3;

  const handleSpin = async () => {
    if (isSpinning || spinsLeft <= 0) return;
    
    setIsSpinning(true);
    // Random rotation between 5 and 10 full spins + random angle
    const newRotation = rotation + (360 * 5) + Math.floor(Math.random() * 360);
    setRotation(newRotation);

    setTimeout(async () => {
      setIsSpinning(false);
      const winAmount = 50; // Mock win amount
      
      try {
        const userRef = doc(db, 'users', playerState.uid);
        await updateDoc(userRef, {
          coins: playerState.coins + winAmount,
          spinsToday: hasSpunToday ? playerState.spinsToday + 1 : 1,
          lastSpinDate: today
        });
        alert(`You won ${winAmount} coins!`);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${playerState.uid}`);
      }
    }, 3000);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center p-6"
    >
      <button 
        onClick={onClose}
        className="absolute top-6 right-6 w-10 h-10 bg-white/10 rounded-full flex items-center justify-center text-white"
      >
        <X className="w-6 h-6" />
      </button>

      <h2 className="text-4xl font-black text-white text-shadow-glow mb-2">LUCKY SPIN</h2>
      <p className="text-blue-200 font-bold mb-10">Spins left today: <span className="text-yellow-400">{spinsLeft}/3</span></p>

      <div className="relative w-72 h-72 mb-12">
        {/* Pointer */}
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 bg-white rotate-45 z-10 shadow-lg" />
        
        {/* Wheel */}
        <motion.div 
          animate={{ rotate: rotation }}
          transition={{ duration: 3, ease: "circOut" }}
          className="w-full h-full rounded-full border-8 border-yellow-500 overflow-hidden shadow-[0_0_30px_rgba(255,215,0,0.5)] relative"
          style={{
            background: 'conic-gradient(#ef4444 0 60deg, #3b82f6 60deg 120deg, #10b981 120deg 180deg, #f59e0b 180deg 240deg, #8b5cf6 240deg 300deg, #ec4899 300deg 360deg)'
          }}
        >
          {/* Inner circle */}
          <div className="absolute inset-0 m-auto w-12 h-12 bg-white rounded-full z-10 shadow-inner" />
          
          {/* Segments text (mock) */}
          {[50, 100, 200, 50, 60, 50].map((amount, i) => (
            <div 
              key={i}
              className="absolute inset-0 flex items-start justify-center pt-8 text-white font-bold text-xl"
              style={{ transform: `rotate(${i * 60 + 30}deg)` }}
            >
              {amount}
            </div>
          ))}
        </motion.div>
      </div>

      {spinsLeft > 0 ? (
        <button 
          onClick={handleSpin}
          disabled={isSpinning}
          className={`w-48 py-4 rounded-full font-black text-xl text-yellow-900 ${isSpinning ? 'bg-gray-400' : 'bg-gradient-to-b from-yellow-300 to-yellow-500 btn-glow-yellow'}`}
        >
          {isSpinning ? 'SPINNING...' : 'SPIN'}
        </button>
      ) : (
        <div className="bg-red-500/20 border border-red-500 text-red-400 px-6 py-3 rounded-xl flex items-center gap-2 font-bold">
          <AlertCircle className="w-5 h-5" /> Come back tomorrow!
        </div>
      )}
    </motion.div>
  );
}

