import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User, Mail, Hash, LogOut, ShieldAlert, Inbox } from 'lucide-react';
import { PlayerState } from '../types';
import { logout } from '../../firebase';
import InboxModal from './InboxModal';

interface ProfileScreenProps {
  playerState: PlayerState;
  onAdminClick: () => void;
}

export default function ProfileScreen({ playerState, onAdminClick }: ProfileScreenProps) {
  const [showInbox, setShowInbox] = useState(false);

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="h-full flex flex-col p-6 overflow-y-auto pb-24"
    >
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-black text-white text-shadow-glow">PROFILE</h2>
        <button 
          onClick={() => setShowInbox(true)}
          className="w-12 h-12 bg-blue-500/20 border border-blue-400 rounded-full flex items-center justify-center text-blue-400 hover:bg-blue-500/30 transition-colors relative"
        >
          <Inbox className="w-6 h-6" />
        </button>
      </div>

      <div className="bg-card-bg border-2 border-card-border rounded-3xl p-6 flex flex-col items-center mb-6 shadow-xl relative">
        <div className="w-24 h-24 bg-blue-500 rounded-full flex items-center justify-center border-4 border-white mb-4 shadow-lg">
          <User className="text-white w-12 h-12" />
        </div>
        
        <h3 className="text-2xl font-bold text-white">{playerState.name}</h3>
        <p className="text-blue-200 font-bold mb-4">Level {playerState.level}</p>

        <div className="w-full space-y-3">
          <div className="flex items-center bg-black/30 p-3 rounded-xl border border-white/10">
            <Hash className="w-5 h-5 text-blue-400 mr-3" />
            <div>
              <div className="text-[10px] text-blue-200 uppercase font-bold">Gaming ID</div>
              <div className="text-white font-mono">{playerState.gamingId}</div>
            </div>
          </div>

          <div className="flex items-center bg-black/30 p-3 rounded-xl border border-white/10">
            <Mail className="w-5 h-5 text-blue-400 mr-3" />
            <div>
              <div className="text-[10px] text-blue-200 uppercase font-bold">Email</div>
              <div className="text-white text-sm">{playerState.email}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Admin Panel Button */}
      {(playerState.role === 'admin' || playerState.email === 'adityadake627@gmail.com') && (
        <motion.button 
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onAdminClick}
          className="w-full py-4 rounded-xl bg-red-500/20 border border-red-500 text-red-400 font-bold flex items-center justify-center gap-2 mb-4 hover:bg-red-500/30 transition-colors"
        >
          <ShieldAlert className="w-5 h-5" /> ADMIN PANEL
        </motion.button>
      )}

      <motion.button 
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={logout}
        className="w-full py-4 rounded-xl bg-white/10 border border-white/20 text-white font-bold flex items-center justify-center gap-2 hover:bg-white/20 transition-colors mt-auto"
      >
        <LogOut className="w-5 h-5" /> LOGOUT
      </motion.button>

      <AnimatePresence>
        {showInbox && (
          <InboxModal playerState={playerState} onClose={() => setShowInbox(false)} />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
