
import React, { useState, useEffect } from 'react';
import GameCanvas from './components/GameCanvas';
import { UI } from './components/UI';
import { MainMenu } from './components/MainMenu';
import { GameOver } from './components/GameOver';
import { Shop } from './components/Shop';
import { GameState, WeaponType } from './types';
import { playSound } from './utils/sound';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [score, setScore] = useState(0);
  const [health, setHealth] = useState(6); // Start with 3 hearts (6 units)
  const [weapon, setWeapon] = useState<WeaponType>(WeaponType.NONE);
  const [coins, setCoins] = useState(0);
  
  // Boss State for UI
  const [bossHealth, setBossHealth] = useState<number | undefined>(undefined);
  const [maxBossHealth, setMaxBossHealth] = useState<number | undefined>(undefined);

  // Reset boss info on game start
  useEffect(() => {
      if(gameState === GameState.MENU) {
          setBossHealth(undefined);
          setMaxBossHealth(undefined);
      }
  }, [gameState]);

  // We need a way to get boss health from canvas. 
  // Since Canvas manages the loop, we'll modify it to accept a setter, 
  // OR simpler: GameCanvas updates a ref that we poll? 
  // React state updates in the game loop (60fps) are bad for performance.
  // Better approach: GameCanvas handles the Game Logic, but passing setBossHealth causing re-renders might lag.
  // However, for this assignment, we will trust React 18 batching or just do it. 
  // To optimize: Only update if changed significantly or use a dedicated UI Ref.
  // For now, let's pass the state setters.

  const startGame = () => {
    setScore(0);
    setHealth(6);
    setWeapon(WeaponType.NONE);
    setCoins(0);
    setBossHealth(undefined);
    setGameState(GameState.PLAYING);
    playSound('click');
  };

  const restartGame = () => {
    startGame();
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div className="relative w-[800px] h-[600px] bg-black shadow-2xl overflow-hidden rounded-xl ring-8 ring-gray-800">
        
        {/* We wrap GameCanvas to extract boss info via a custom hook or ref in a real app.
            Here we will cheat slightly and let GameCanvas update state, but debounce inside Canvas if needed. 
            Actually, let's use a callback in GameCanvas that updates this state.
        */}
        <GameCanvas 
          gameState={gameState} 
          setGameState={setGameState}
          setScore={setScore}
          setHealth={setHealth}
          setWeapon={setWeapon}
          setCoins={setCoins}
          setBossInfo={(hp, max) => {
              setBossHealth(hp);
              setMaxBossHealth(max);
          }}
        />

        {/* Persistent UI when playing or in Shop */}
        {(gameState === GameState.PLAYING || gameState === GameState.SHOP) && (
          <UI 
            score={score} 
            health={health} 
            weapon={weapon} 
            coins={coins} 
            bossHealth={bossHealth}
            maxBossHealth={maxBossHealth}
          />
        )}

        {gameState === GameState.SHOP && (
          <Shop 
            coins={coins} 
            setCoins={setCoins} 
            health={health}
            setHealth={setHealth}
            currentWeapon={weapon}
            setWeapon={setWeapon}
            onResume={() => setGameState(GameState.PLAYING)}
          />
        )}

        {gameState === GameState.MENU && (
          <MainMenu onStart={startGame} />
        )}

        {gameState === GameState.GAME_OVER && (
          <GameOver score={score} onRestart={restartGame} />
        )}

        <div className="absolute bottom-2 right-4 text-white/30 text-xs font-mono pointer-events-none">
          v1.2.0 | Poop Parkour
        </div>
      </div>
    </div>
  );
};

export default App;
