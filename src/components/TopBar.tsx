import React from 'react';
import { Settings, User, Coins, Star } from 'lucide-react';
import { PlayerState } from '../types';

interface TopBarProps {
  playerState: PlayerState;
  onProfileClick: () => void;
}

export default function TopBar({ playerState, onProfileClick }: TopBarProps) {
  return (
    <div className="flex items-center justify-between p-4 z-10 relative">
      {/* Player Profile */}
      <button onClick={onProfileClick} className="flex items-center bg-[rgba(0,0,0,0.3)] rounded-full p-1 pr-4 border border-[rgba(255,255,255,0.1)] hover:bg-[rgba(255,255,255,0.1)] transition-colors text-left">
        <div className="relative">
          <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center border-2 border-white overflow-hidden">
            <User className="text-white w-6 h-6" />
          </div>
          <div className="absolute -bottom-1 -right-1 bg-yellow-500 text-[10px] font-bold px-1.5 rounded-full border border-white flex items-center">
            <Star className="w-2 h-2 mr-0.5 fill-white" />
            {playerState.level}
          </div>
        </div>
        <div className="ml-2">
          <div className="text-xs text-blue-200 font-bold leading-tight uppercase">ID: {playerState.gamingId}</div>
          <div className="text-sm font-bold text-white leading-tight">{playerState.name}</div>
        </div>
      </button>

      {/* Coins & Settings */}
      <div className="flex items-center gap-3">
        <div className="flex items-center bg-[rgba(0,0,0,0.3)] rounded-full px-3 py-1.5 border border-[rgba(255,255,255,0.1)]">
          <div className="w-5 h-5 bg-yellow-400 rounded-full flex items-center justify-center mr-2 shadow-[0_0_8px_rgba(255,215,0,0.8)]">
            <span className="text-yellow-800 text-[10px] font-black">C</span>
          </div>
          <span className="font-bold text-white text-sm">{playerState.coins.toLocaleString()}</span>
          <div className="ml-2 w-4 h-4 bg-yellow-500 rounded flex items-center justify-center cursor-pointer hover:bg-yellow-400 transition-colors">
            <span className="text-black text-xs font-bold leading-none">+</span>
          </div>
        </div>
        
        <button className="w-10 h-10 bg-[rgba(0,0,0,0.3)] rounded-xl flex items-center justify-center border border-[rgba(255,255,255,0.1)] hover:bg-[rgba(255,255,255,0.1)] transition-colors">
          <Settings className="text-white w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

