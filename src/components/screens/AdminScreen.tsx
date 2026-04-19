import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Users, Send, CheckCircle2 } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { collection, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';
import { PlayerState } from '../types';

export default function AdminScreen() {
  const [users, setUsers] = useState<PlayerState[]>([]);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [giftAmount, setGiftAmount] = useState('100');
  const [message, setMessage] = useState('Here is a gift for you!');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const usersSnap = await getDocs(collection(db, 'users'));
        const usersList = usersSnap.docs.map(doc => doc.data() as PlayerState);
        setUsers(usersList);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'users');
      }
    };
    fetchUsers();
  }, []);

  const handleSendGift = async () => {
    if (!selectedUser) return;
    try {
      await addDoc(collection(db, 'messages'), {
        toUserId: selectedUser,
        fromAdmin: 'Admin',
        content: message,
        giftCoins: parseInt(giftAmount) || 0,
        read: false,
        createdAt: new Date().toISOString()
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      setSelectedUser(null);
      setMessage('Here is a gift for you!');
      setGiftAmount('100');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'messages');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="h-full flex flex-col p-6 overflow-y-auto pb-24"
    >
      <div className="flex items-center gap-3 mb-6">
        <Users className="w-8 h-8 text-red-400" />
        <h2 className="text-2xl font-black text-white text-shadow-glow">ADMIN PANEL</h2>
      </div>

      <div className="bg-card-bg border-2 border-card-border rounded-2xl p-4 mb-6">
        <h3 className="text-white font-bold mb-3">Send Gift Message</h3>
        
        <select 
          value={selectedUser || ''} 
          onChange={(e) => setSelectedUser(e.target.value)}
          className="w-full bg-black/30 border border-white/20 rounded-xl p-3 text-white mb-3 outline-none focus:border-blue-400"
        >
          <option value="" disabled>Select User</option>
          {users.map(u => (
            <option key={u.uid} value={u.uid}>{u.name} ({u.email})</option>
          ))}
        </select>

        <input 
          type="number" 
          value={giftAmount}
          onChange={(e) => setGiftAmount(e.target.value)}
          placeholder="Gift Coins Amount"
          className="w-full bg-black/30 border border-white/20 rounded-xl p-3 text-white mb-3 outline-none focus:border-blue-400"
        />

        <textarea 
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Message"
          rows={3}
          className="w-full bg-black/30 border border-white/20 rounded-xl p-3 text-white mb-3 outline-none focus:border-blue-400 resize-none"
        />

        <button 
          onClick={handleSendGift}
          disabled={!selectedUser}
          className="w-full py-3 rounded-xl bg-blue-500 text-white font-bold flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {success ? <CheckCircle2 className="w-5 h-5" /> : <Send className="w-5 h-5" />}
          {success ? 'SENT!' : 'SEND GIFT'}
        </button>
      </div>

      <h3 className="text-white font-bold mb-3">All Users ({users.length})</h3>
      <div className="space-y-2">
        {users.map(u => (
          <div key={u.uid} className="bg-black/20 border border-white/10 rounded-xl p-3">
            <div className="flex justify-between items-start">
              <div>
                <div className="text-white font-bold">{u.name}</div>
                <div className="text-xs text-blue-200">{u.email}</div>
                <div className="text-[10px] text-gray-400 mt-1">ID: {u.gamingId}</div>
              </div>
              <div className="text-right">
                <div className="text-yellow-400 font-bold text-sm">{u.coins} C</div>
                <div className="text-xs text-white/50">Lv {u.level}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
