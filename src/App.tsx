/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Screen, PlayerState } from './types';
import TopBar from './components/TopBar';
import BottomNav from './components/BottomNav';
import LobbyScreen from './components/screens/LobbyScreen';
import InventoryScreen from './components/screens/InventoryScreen';
import ShopScreen from './components/screens/ShopScreen';
import GameplayScreen from './components/screens/GameplayScreen';
import LuckySpinScreen from './components/screens/LuckySpinScreen';
import GameOverScreen from './components/screens/GameOverScreen';
import AuthScreen from './components/screens/AuthScreen';
import ProfileScreen from './components/screens/ProfileScreen';
import AdminScreen from './components/screens/AdminScreen';
import DailyRewardModal from './components/screens/DailyRewardModal';
import SettingsModal from './components/SettingsModal';
import PaymentChatModal from './components/PaymentChatModal';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot, updateDoc } from 'firebase/firestore';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('lobby');
  const [activeGameId, setActiveGameId] = useState<string | null>(null);
  const [lastScore, setLastScore] = useState(0);
  const [playerState, setPlayerState] = useState<PlayerState | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [showPaymentChat, setShowPaymentChat] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUserId(user.uid);
        // Check if user exists in Firestore
        const userRef = doc(db, 'users', user.uid);
        try {
          const userSnap = await getDoc(userRef);
          if (!userSnap.exists()) {
            // Create new user
            const gamingId = 'GPH' + Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
            const newUser: PlayerState = {
              uid: user.uid,
              email: user.email || '',
              gamingId,
              name: user.displayName || 'Player',
              coins: 200, // 200 coins bonus
              level: 1,
              role: 'user',
              spinsToday: 0,
              lastSpinDate: new Date().toISOString().split('T')[0],
              lastDailyRewardDate: '',
              dailyRewardStreak: 0,
              activeTheme: 'Classic',
              unlockedThemes: ['Classic'],
            };
            await setDoc(userRef, newUser);
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
        }
      } else {
        setUserId(null);
        setPlayerState(null);
      }
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!userId || !isAuthReady) return;

    const userRef = doc(db, 'users', userId);
    const unsubscribe = onSnapshot(userRef, (docSnap) => {
      if (docSnap.exists()) {
        setPlayerState(docSnap.data() as PlayerState);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${userId}`);
    });

    return () => unsubscribe();
  }, [userId, isAuthReady]);

  if (!isAuthReady) {
    return <div className="flex items-center justify-center h-screen bg-[#0A1033] text-white">Loading...</div>;
  }

  if (!userId || !playerState) {
    return <AuthScreen />;
  }

  const handlePlayGame = (gameId: string) => {
    setActiveGameId(gameId);
    setCurrentScreen('game');
  };

  const handleGameOver = async (score: number) => {
    setLastScore(score);
    // Add coins based on score
    const coinsEarned = Math.floor(score / 10);
    const userRef = doc(db, 'users', userId);
    try {
      const newTotalScore = (playerState.totalScore || 0) + score;
      const newLevel = Math.max(playerState.level || 1, Math.floor(newTotalScore / 1000) + 1);
      
      await updateDoc(userRef, {
        coins: playerState.coins + coinsEarned,
        totalScore: newTotalScore,
        level: newLevel
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${userId}`);
    }
    setCurrentScreen('gameover');
  };

  const showNavigation = ['lobby', 'inventory', 'shop', 'profile', 'admin'].includes(currentScreen);

  return (
    <div className="flex flex-col h-[100dvh] w-full max-w-md mx-auto bg-game-gradient relative overflow-hidden shadow-2xl sm:rounded-3xl sm:h-[90vh] sm:my-[5vh] sm:border-4 sm:border-card-border">
      {currentScreen !== 'game' && currentScreen !== 'gameover' && (
        <TopBar 
          playerState={playerState} 
          onProfileClick={() => setCurrentScreen('profile')} 
          onSettingsClick={() => setShowSettings(true)}
        />
      )}

      <div className="flex-1 relative overflow-hidden">
        <AnimatePresence mode="wait">
          {currentScreen === 'lobby' && (
            <LobbyScreen 
              key="lobby" 
              onPlay={handlePlayGame} 
              onSpin={() => setCurrentScreen('spin')}
              playerLevel={playerState.level}
            />
          )}
          {currentScreen === 'inventory' && (
            <InventoryScreen 
              key="inventory" 
              activeTheme={playerState.activeTheme}
              unlockedThemes={playerState.unlockedThemes}
              onSelectTheme={async (theme) => {
                try {
                  await updateDoc(doc(db, 'users', userId), { activeTheme: theme });
                } catch (error) {
                  handleFirestoreError(error, OperationType.UPDATE, `users/${userId}`);
                }
              }}
            />
          )}
          {currentScreen === 'shop' && (
            <ShopScreen key="shop" playerState={playerState} onBuyCoins={() => setShowPaymentChat(true)} />
          )}
          {currentScreen === 'profile' && (
            <ProfileScreen key="profile" playerState={playerState} onAdminClick={() => setCurrentScreen('admin')} />
          )}
          {currentScreen === 'admin' && (playerState.role === 'admin' || playerState.email === 'adityadake627@gmail.com') && (
            <AdminScreen key="admin" />
          )}
          {currentScreen === 'game' && activeGameId && (
            <GameplayScreen 
              key="game" 
              gameId={activeGameId} 
              theme={playerState.activeTheme}
              onGameOver={handleGameOver}
              onPause={() => setCurrentScreen('lobby')}
              soundEnabled={soundEnabled}
            />
          )}
          {currentScreen === 'spin' && (
            <LuckySpinScreen 
              key="spin" 
              playerState={playerState}
              onClose={() => setCurrentScreen('lobby')}
            />
          )}
          {currentScreen === 'gameover' && (
            <GameOverScreen 
              key="gameover" 
              score={lastScore}
              bestScore={2226} 
              onContinue={() => setCurrentScreen('game')}
              onHome={() => setCurrentScreen('lobby')}
            />
          )}
          {currentScreen === 'reward' && playerState && (
            <DailyRewardModal 
              key="reward"
              playerState={playerState} 
              onClose={() => setCurrentScreen('lobby')} 
            />
          )}
        </AnimatePresence>
        
        {currentScreen === 'lobby' && playerState.lastDailyRewardDate !== new Date().toISOString().split('T')[0] && (
          <DailyRewardModal playerState={playerState} onClose={() => {}} />
        )}
      </div>

      {showNavigation && (
        <BottomNav currentScreen={currentScreen} onNavigate={setCurrentScreen} />
      )}

      <AnimatePresence>
        {showSettings && (
          <SettingsModal 
            soundEnabled={soundEnabled} 
            setSoundEnabled={setSoundEnabled} 
            onClose={() => setShowSettings(false)} 
          />
        )}
        {showPaymentChat && (
          <PaymentChatModal onClose={() => setShowPaymentChat(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}

