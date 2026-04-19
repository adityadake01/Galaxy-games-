export type Screen = 'lobby' | 'inventory' | 'shop' | 'game' | 'spin' | 'reward' | 'gameover' | 'profile' | 'admin';

export interface PlayerState {
  uid: string;
  email: string;
  gamingId: string;
  name: string;
  coins: number;
  level: number;
  role: 'user' | 'admin';
  spinsToday: number;
  lastSpinDate: string;
  lastDailyRewardDate: string;
  dailyRewardStreak: number;
  activeTheme: string;
  unlockedThemes: string[];
}

export interface GameConfig {
  id: string;
  name: string;
  icon: any; // Lucide icon component
  color: string;
  unlockedAt: number;
}

export interface Message {
  id: string;
  toUserId: string;
  fromAdmin: string;
  content: string;
  giftCoins: number;
  read: boolean;
  createdAt: string;
}

