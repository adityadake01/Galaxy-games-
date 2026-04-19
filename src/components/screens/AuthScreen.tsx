import React, { useState } from 'react';
import { motion } from 'motion/react';
import { signInWithGoogle } from '../../firebase';
import { LogIn, Loader2 } from 'lucide-react';

export default function AuthScreen() {
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleLogin = async () => {
    if (isLoggingIn) return;
    setIsLoggingIn(true);
    try {
      await signInWithGoogle();
    } catch (error: any) {
      console.error("Login failed", error);
      // Ignore cancellation errors as they are user-initiated
      if (error.code !== 'auth/cancelled-popup-request' && error.code !== 'auth/popup-closed-by-user') {
        alert("Login failed. Please try again.");
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="flex flex-col h-[100dvh] w-full max-w-md mx-auto bg-game-gradient relative overflow-hidden shadow-2xl sm:rounded-3xl sm:h-[90vh] sm:my-[5vh] sm:border-4 sm:border-card-border items-center justify-center p-6">
      <motion.div 
        animate={{ y: [0, -10, 0] }}
        transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
        className="text-center mb-12"
      >
        <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-blue-300 to-blue-600 filter drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)] leading-none tracking-tighter">
          GALAXY
        </h1>
        <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-300 to-yellow-600 filter drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)] leading-none -mt-2">
          PUZZLE HOUSE
        </h2>
      </motion.div>

      <button 
        onClick={handleLogin}
        disabled={isLoggingIn}
        className="w-full max-w-xs py-4 rounded-full bg-gradient-to-b from-blue-400 to-blue-600 btn-glow-blue flex items-center justify-center gap-3 text-white font-black text-lg disabled:opacity-70 disabled:cursor-not-allowed"
      >
        {isLoggingIn ? (
          <><Loader2 className="w-6 h-6 animate-spin" /> LOGGING IN...</>
        ) : (
          <><LogIn className="w-6 h-6" /> LOGIN WITH GOOGLE</>
        )}
      </button>
    </div>
  );
}

