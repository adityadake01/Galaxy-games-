import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { playSound } from '../../utils/audio';

interface GameplayScreenProps {
  gameId: string;
  theme: string;
  onGameOver: (score: number) => void;
  onPause: () => void;
  soundEnabled: boolean;
}

export default function GameplayScreen({ gameId, theme, onGameOver, onPause, soundEnabled }: GameplayScreenProps) {
  const [score, setScore] = useState(0);
  const [progress, setProgress] = useState(0);
  const [gameState, setGameState] = useState<any>({});
  const requestRef = useRef<number>();

  // Theme specific backgrounds
  const getThemeBg = () => {
    switch(theme) {
      case 'Snow': return 'bg-gradient-to-b from-cyan-900 to-blue-900';
      case 'Neon': return 'bg-gradient-to-b from-purple-900 to-black';
      case 'Fire': return 'bg-gradient-to-b from-red-900 to-orange-900';
      default: return 'bg-game-gradient';
    }
  };

  // --- Crazy Knife Logic ---
  const [knives, setKnives] = useState<number[]>([]);
  const [rotation, setRotation] = useState(0);
  
  useEffect(() => {
    if (gameId === 'knife') {
      const animate = () => {
        setRotation(r => (r + 2) % 360);
        requestRef.current = requestAnimationFrame(animate);
      };
      requestRef.current = requestAnimationFrame(animate);
      return () => cancelAnimationFrame(requestRef.current!);
    }
  }, [gameId]);

  const throwKnife = () => {
    playSound('throw', soundEnabled);
    const hitAngle = (360 - rotation) % 360;
    const hit = knives.some(k => Math.abs(k - hitAngle) < 15 || Math.abs(k - hitAngle) > 345);
    
    if (hit) {
      playSound('error', soundEnabled);
      setTimeout(() => onGameOver(score), 500);
    } else {
      playSound('tap', soundEnabled);
      const newKnives = [...knives, hitAngle];
      setKnives(newKnives);
      setScore(s => s + 100);
      setProgress((newKnives.length / 8) * 100);
      if (newKnives.length >= 8) {
        playSound('win', soundEnabled);
        setTimeout(() => onGameOver(score + 500), 1000);
      }
    }
  };

  // --- Water Sort Logic ---
  const [tubes, setTubes] = useState([
    ['red', 'blue', 'green', 'red'],
    ['blue', 'green', 'red', 'blue'],
    ['green', 'red', 'blue', 'green'],
    [], []
  ]);
  const [selectedTube, setSelectedTube] = useState<number | null>(null);

  const handleTubeClick = (index: number) => {
    if (selectedTube === null) {
      if (tubes[index].length > 0) {
        playSound('tap', soundEnabled);
        setSelectedTube(index);
      }
    } else {
      if (selectedTube === index) {
        setSelectedTube(null);
        return;
      }
      
      const sourceTube = [...tubes[selectedTube]];
      const targetTube = [...tubes[index]];
      const colorToMove = sourceTube[sourceTube.length - 1];

      if (targetTube.length < 4 && (targetTube.length === 0 || targetTube[targetTube.length - 1] === colorToMove)) {
        playSound('splash', soundEnabled);
        sourceTube.pop();
        targetTube.push(colorToMove);
        
        const newTubes = [...tubes];
        newTubes[selectedTube] = sourceTube;
        newTubes[index] = targetTube;
        setTubes(newTubes);
        setSelectedTube(null);
        setScore(s => s + 10);

        // Check win
        const isWin = newTubes.every(t => t.length === 0 || (t.length === 4 && t.every(c => c === t[0])));
        if (isWin) {
          playSound('win', soundEnabled);
          setProgress(100);
          setTimeout(() => onGameOver(score + 1000), 1000);
        } else {
          // Calculate progress roughly
          let sorted = 0;
          newTubes.forEach(t => {
            if (t.length === 4 && t.every(c => c === t[0])) sorted++;
          });
          setProgress((sorted / 3) * 100);
        }
      } else {
        playSound('error', soundEnabled);
        setSelectedTube(null);
      }
    }
  };

  // --- Snakes & Ladders / Ludo Logic ---
  const [playerPos, setPlayerPos] = useState(0);
  const [aiPos, setAiPos] = useState(0);
  const [turn, setTurn] = useState<'player' | 'ai'>('player');

  const rollDice = () => {
    if (turn !== 'player') return;
    playSound('throw', soundEnabled);
    const dice = Math.floor(Math.random() * 6) + 1;
    setGameState({ dice });
    
    let newPos = playerPos + dice;
    // Simple snakes/ladders logic
    if (gameId === 'snakes') {
      if (newPos === 5) newPos = 15;
      if (newPos === 12) newPos = 22;
      if (newPos === 18) newPos = 8;
      if (newPos === 25) newPos = 10;
    }
    
    setPlayerPos(newPos);
    setScore(s => s + dice * 10);
    setProgress(Math.min(100, (newPos / 30) * 100));

    if (newPos >= 30) {
      playSound('win', soundEnabled);
      setTimeout(() => onGameOver(score + 500), 1000);
      return;
    }

    setTurn('ai');
    setTimeout(() => {
      playSound('throw', soundEnabled);
      const aiDice = Math.floor(Math.random() * 6) + 1;
      setGameState({ aiDice });
      let aiNew = aiPos + aiDice;
      if (gameId === 'snakes') {
        if (aiNew === 5) aiNew = 15;
        if (aiNew === 12) aiNew = 22;
        if (aiNew === 18) aiNew = 8;
        if (aiNew === 25) aiNew = 10;
      }
      setAiPos(aiNew);
      if (aiNew >= 30) {
        playSound('lose', soundEnabled);
        setTimeout(() => onGameOver(score), 1000);
      } else {
        setTurn('player');
      }
    }, 1000);
  };

  // --- Generic Action for others ---
  const handleAction = () => {
    playSound('tap', soundEnabled);
    let newScore = score + 50;
    let newProgress = progress + 10;
    setScore(newScore);
    setProgress(newProgress);
    if (newProgress >= 100) {
      playSound('win', soundEnabled);
      setTimeout(() => onGameOver(newScore), 500);
    }
  };

  // Level up logic check inside onGameOver
  // We will let App.tsx handle the actual level up based on the score returned,
  // but we can show a nice animation here if we want.
  // For now, we'll just pass the score to App.tsx.

  const renderGameContent = () => {
    switch (gameId) {
      case 'knife':
        return (
          <div className="flex flex-col items-center">
            <motion.div 
              className="w-48 h-48 rounded-full border-[12px] border-orange-500 mb-16 relative flex items-center justify-center shadow-[0_0_30px_rgba(249,115,22,0.5)]"
              style={{ transform: `rotate(${rotation}deg)` }}
            >
              <div className="w-20 h-20 bg-orange-800 rounded-full flex items-center justify-center text-4xl">🎯</div>
              {knives.map((angle, i) => (
                <div key={i} className="absolute w-2 h-16 bg-gray-300 rounded-t-full" style={{ transform: `rotate(${angle}deg) translateY(-36px)` }}>
                  <div className="w-full h-4 bg-gray-800 mt-12" />
                </div>
              ))}
            </motion.div>
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={throwKnife} 
              className="px-10 py-5 bg-orange-500 rounded-full font-black text-2xl text-white shadow-[0_0_20px_rgba(249,115,22,0.6)] transition-transform"
            >
              THROW KNIFE
            </motion.button>
          </div>
        );
      case 'water':
        return (
          <div className="flex flex-col items-center w-full max-w-sm">
            <div className="flex gap-3 mb-12 justify-center w-full">
              {tubes.map((tube, i) => (
                <button 
                  key={i} 
                  onClick={() => handleTubeClick(i)}
                  className={`w-14 h-40 border-4 rounded-b-2xl relative overflow-hidden flex flex-col justify-end transition-all ${
                    selectedTube === i ? 'border-yellow-400 -translate-y-4 shadow-[0_0_15px_rgba(250,204,21,0.5)]' : 'border-white/50'
                  }`}
                >
                  {tube.map((color, j) => (
                    <div key={j} className="w-full h-1/4 border-t border-black/20" style={{ backgroundColor: color }} />
                  ))}
                </button>
              ))}
            </div>
            <p className="text-blue-200 font-bold text-center">Tap a tube to select, tap another to pour.</p>
          </div>
        );
      case 'snakes':
      case 'ludo':
        return (
          <div className="flex flex-col items-center w-full">
            <div className="w-full max-w-xs bg-green-900/50 rounded-2xl p-4 mb-8 border border-green-500/30">
              <div className="flex justify-between items-center mb-4">
                <div className="flex flex-col items-center">
                  <span className="text-blue-300 font-bold mb-1">YOU</span>
                  <div className="w-10 h-10 bg-blue-500 rounded-full border-2 border-white flex items-center justify-center font-bold text-white shadow-lg">
                    {playerPos}
                  </div>
                </div>
                <div className="text-2xl font-black text-white/50">VS</div>
                <div className="flex flex-col items-center">
                  <span className="text-red-300 font-bold mb-1">AI</span>
                  <div className="w-10 h-10 bg-red-500 rounded-full border-2 border-white flex items-center justify-center font-bold text-white shadow-lg">
                    {aiPos}
                  </div>
                </div>
              </div>
              <div className="w-full h-4 bg-black/50 rounded-full overflow-hidden relative">
                <div className="absolute top-0 bottom-0 bg-blue-500 transition-all duration-500" style={{ width: `${(playerPos/30)*100}%` }} />
                <div className="absolute top-0 bottom-0 bg-red-500 transition-all duration-500 opacity-50" style={{ width: `${(aiPos/30)*100}%` }} />
              </div>
              <p className="text-center text-white/50 text-xs mt-2">First to 30 wins!</p>
            </div>
            
            <div className="flex flex-col items-center">
              <div className="w-32 h-32 bg-white rounded-3xl flex items-center justify-center text-6xl shadow-2xl mb-8 text-black border-4 border-gray-200">
                {gameState.dice ? ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'][gameState.dice - 1] : '🎲'}
              </div>
              <motion.button 
                whileHover={turn === 'player' ? { scale: 1.05 } : {}}
                whileTap={turn === 'player' ? { scale: 0.95 } : {}}
                onClick={rollDice} 
                disabled={turn !== 'player'}
                className={`px-10 py-5 rounded-full font-black text-2xl text-white transition-all ${
                  turn === 'player' ? 'bg-green-500 shadow-[0_0_20px_rgba(34,197,94,0.6)]' : 'bg-gray-600 opacity-50'
                }`}
              >
                {turn === 'player' ? 'ROLL DICE' : 'AI TURN...'}
              </motion.button>
            </div>
          </div>
        );
      default:
        return (
          <div className="flex flex-col items-center">
            <div className="text-8xl mb-12 animate-bounce">🎮</div>
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleAction} 
              className="px-10 py-5 bg-blue-500 rounded-full font-black text-2xl text-white shadow-[0_0_20px_rgba(59,130,246,0.6)]"
            >
              PLAY MOVE
            </motion.button>
          </div>
        );
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      className={`absolute inset-0 z-50 flex flex-col ${getThemeBg()}`}
    >
      {/* Game Header */}
      <div className="flex justify-between items-center p-6">
        <button 
          onClick={onPause}
          className="w-10 h-10 bg-black/30 rounded-xl flex items-center justify-center border border-white/10 backdrop-blur-sm mr-4"
        >
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>

        <div className="flex flex-col flex-1">
          <span className="text-[10px] uppercase font-bold text-blue-200 tracking-wider">Score</span>
          <span className="text-3xl font-black text-white">{score}</span>
        </div>
        
        <div className="flex flex-col items-end">
          <span className="text-[10px] uppercase font-bold text-blue-200 tracking-wider">Progress</span>
          <span className="text-xl font-bold text-white">{Math.floor(Math.min(100, progress))}%</span>
        </div>
      </div>

      {/* Game Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 pb-12">
        <h2 className="text-white font-black mb-8 tracking-widest uppercase opacity-90 text-3xl text-shadow-glow">
          {gameId.replace('_', ' ')}
        </h2>
        
        {renderGameContent()}
        
        {/* Progress Bar */}
        <div className="w-full max-w-xs h-4 bg-black/50 rounded-full mt-12 overflow-hidden border border-white/10">
          <motion.div 
            className="h-full bg-gradient-to-r from-blue-400 to-purple-500"
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, progress)}%` }}
          />
        </div>
      </div>
    </motion.div>
  );
}
