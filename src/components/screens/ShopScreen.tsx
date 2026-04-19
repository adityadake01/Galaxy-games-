import React from 'react';
import { motion } from 'motion/react';
import { ShoppingCart, Zap, Palette, Shield, CreditCard } from 'lucide-react';
import { PlayerState } from '../types';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { doc, updateDoc } from 'firebase/firestore';

interface ShopScreenProps {
  playerState: PlayerState;
  onBuyCoins: () => void;
}

const SHOP_ITEMS = [
  { id: 'theme_neon', type: 'theme', name: 'Neon Theme', desc: 'Unlock the futuristic Neon color theme for all games.', price: 500, icon: Palette, color: 'text-purple-400' },
  { id: 'theme_fire', type: 'theme', name: 'Fire Theme', desc: 'Unlock the blazing Fire color theme for all games.', price: 1000, icon: Palette, color: 'text-red-400' },
  { id: 'power_shield', type: 'powerup', name: 'Score Shield', desc: 'Protect your score from dropping on your next game over.', price: 200, icon: Shield, color: 'text-blue-400' },
  { id: 'power_boost', type: 'powerup', name: 'Coin Booster', desc: 'Double your coin earnings for the next 3 games.', price: 300, icon: Zap, color: 'text-yellow-400' },
];

export default function ShopScreen({ playerState, onBuyCoins }: ShopScreenProps) {
  const handlePurchase = async (item: any) => {
    if (playerState.coins < item.price) {
      alert("Not enough coins!");
      return;
    }

    try {
      const userRef = doc(db, 'users', playerState.uid);
      const updates: any = {
        coins: playerState.coins - item.price
      };

      if (item.type === 'theme') {
        const themeName = item.name.split(' ')[0]; // "Neon", "Fire"
        if (!playerState.unlockedThemes.includes(themeName)) {
          updates.unlockedThemes = [...playerState.unlockedThemes, themeName];
        } else {
          alert("You already own this theme!");
          return;
        }
      }

      await updateDoc(userRef, updates);
      alert(`Successfully purchased ${item.name}!`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${playerState.uid}`);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="h-full flex flex-col p-6 overflow-y-auto pb-24"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <ShoppingCart className="w-8 h-8 text-blue-400" />
          <h2 className="text-3xl font-black text-white text-shadow-glow">SHOP</h2>
        </div>
        
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onBuyCoins}
          className="bg-gradient-to-r from-green-500 to-emerald-600 px-4 py-2 rounded-full flex items-center gap-2 shadow-[0_0_15px_rgba(16,185,129,0.5)] transition-transform"
        >
          <CreditCard className="w-4 h-4 text-white" />
          <span className="text-white font-bold text-xs">BUY COINS</span>
        </motion.button>
      </div>

      <div className="space-y-4">
        {SHOP_ITEMS.map((item) => {
          const isThemeOwned = item.type === 'theme' && playerState.unlockedThemes.includes(item.name.split(' ')[0]);
          const Icon = item.icon;

          return (
            <div key={item.id} className="bg-card-bg border-2 border-card-border rounded-2xl p-4 flex items-center gap-4 relative overflow-hidden">
              <div className="w-16 h-16 bg-black/30 rounded-xl flex items-center justify-center border border-white/10 shrink-0">
                <Icon className={`w-8 h-8 ${item.color}`} />
              </div>
              
              <div className="flex-1">
                <h3 className="text-white font-bold text-lg leading-tight">{item.name}</h3>
                <p className="text-blue-200 text-xs mt-1 line-clamp-2">{item.desc}</p>
                
                <div className="mt-2 flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <div className="w-4 h-4 bg-yellow-400 rounded-full flex items-center justify-center">
                      <span className="text-yellow-900 text-[8px] font-black">C</span>
                    </div>
                    <span className="text-yellow-400 font-bold">{item.price}</span>
                  </div>
                  
                  <motion.button 
                    whileHover={!isThemeOwned && playerState.coins >= item.price ? { scale: 1.05 } : {}}
                    whileTap={!isThemeOwned && playerState.coins >= item.price ? { scale: 0.95 } : {}}
                    onClick={() => handlePurchase(item)}
                    disabled={isThemeOwned || playerState.coins < item.price}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold ${
                      isThemeOwned 
                        ? 'bg-gray-600 text-gray-400' 
                        : playerState.coins >= item.price 
                          ? 'bg-blue-500 text-white hover:bg-blue-400' 
                          : 'bg-red-500/50 text-white/50'
                    }`}
                  >
                    {isThemeOwned ? 'OWNED' : 'BUY'}
                  </motion.button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

