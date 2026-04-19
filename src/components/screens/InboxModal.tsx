import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Mail, Gift, X } from 'lucide-react';
import { PlayerState, Message } from '../types';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore';

interface InboxModalProps {
  playerState: PlayerState;
  onClose: () => void;
}

export default function InboxModal({ playerState, onClose }: InboxModalProps) {
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'messages'), where('toUserId', '==', playerState.uid));
    const unsubscribe = onSnapshot(q, (snap) => {
      const msgs = snap.docs.map(d => ({ id: d.id, ...d.data() } as Message));
      // Sort by newest first
      msgs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setMessages(msgs);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'messages');
    });

    return () => unsubscribe();
  }, [playerState.uid]);

  const handleClaimGift = async (msg: Message) => {
    if (msg.read) return;
    
    try {
      // Update message to read
      await updateDoc(doc(db, 'messages', msg.id), { read: true });
      
      // Add coins to user
      if (msg.giftCoins > 0) {
        await updateDoc(doc(db, 'users', playerState.uid), {
          coins: playerState.coins + msg.giftCoins
        });
        alert(`Claimed ${msg.giftCoins} coins!`);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `messages/${msg.id}`);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-[100] bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center p-6"
    >
      <div className="bg-card-bg border-2 border-card-border rounded-3xl p-6 w-full max-w-sm relative shadow-2xl max-h-[80vh] flex flex-col">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 bg-white/10 rounded-full flex items-center justify-center text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <Mail className="w-8 h-8 text-blue-400" />
          <h2 className="text-2xl font-black text-white text-shadow-glow">INBOX</h2>
        </div>

        <div className="flex-1 overflow-y-auto space-y-3 pr-2">
          {messages.length === 0 ? (
            <p className="text-blue-200 text-center py-8">No messages yet.</p>
          ) : (
            messages.map(msg => (
              <div key={msg.id} className={`bg-black/30 border ${msg.read ? 'border-white/10 opacity-70' : 'border-blue-400/50'} rounded-xl p-4`}>
                <div className="flex justify-between items-start mb-2">
                  <span className="text-blue-200 text-xs font-bold">From: {msg.fromAdmin}</span>
                  <span className="text-white/40 text-[10px]">{new Date(msg.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="text-white text-sm mb-3">{msg.content}</p>
                
                {msg.giftCoins > 0 && (
                  <button 
                    onClick={() => handleClaimGift(msg)}
                    disabled={msg.read}
                    className={`w-full py-2 rounded-lg font-bold text-sm flex items-center justify-center gap-2 ${
                      msg.read 
                        ? 'bg-gray-600 text-gray-400' 
                        : 'bg-gradient-to-b from-yellow-400 to-orange-500 text-yellow-900 btn-glow-yellow'
                    }`}
                  >
                    <Gift className="w-4 h-4" />
                    {msg.read ? 'CLAIMED' : `CLAIM ${msg.giftCoins} COINS`}
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </motion.div>
  );
}
