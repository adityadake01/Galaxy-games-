import React from 'react';
import { Home, Package, ShoppingCart, Gift, RefreshCw } from 'lucide-react';
import { Screen } from '../types';
import { motion } from 'motion/react';

interface BottomNavProps {
  currentScreen: Screen;
  onNavigate: (screen: Screen) => void;
}

export default function BottomNav({ currentScreen, onNavigate }: BottomNavProps) {
  const navItems = [
    { id: 'lobby', icon: Home, label: 'Lobby' },
    { id: 'inventory', icon: Package, label: 'Inventory' },
    { id: 'spin', icon: RefreshCw, label: 'Spin' },
    { id: 'reward', icon: Gift, label: 'Reward' },
    { id: 'shop', icon: ShoppingCart, label: 'Shop' },
  ];

  return (
    <div className="bg-[#0A1033] border-t border-[#2A3A8C] pb-safe pt-2 px-2 z-20 relative">
      <div className="flex justify-between items-center max-w-sm mx-auto pb-4">
        {navItems.map((item) => {
          const isActive = currentScreen === item.id;
          const Icon = item.icon;
          
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id as Screen)}
              className="relative flex flex-col items-center justify-center w-14 h-14"
            >
              {isActive && (
                <motion.div 
                  layoutId="nav-indicator"
                  className="absolute -top-2 w-8 h-1 bg-blue-400 rounded-full shadow-[0_0_10px_rgba(0,191,255,0.8)]"
                />
              )}
              <Icon 
                className={`w-6 h-6 mb-1 transition-colors ${isActive ? 'text-blue-400' : 'text-blue-200/50'}`} 
                strokeWidth={isActive ? 2.5 : 2}
              />
              <span className={`text-[9px] font-bold transition-colors ${isActive ? 'text-blue-400' : 'text-blue-200/50'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
