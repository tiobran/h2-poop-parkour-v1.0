
import React from 'react';
import { WeaponType } from '../types';

interface UIProps {
  score: number;
  health: number;
  weapon: WeaponType;
  coins: number;
  bossHealth?: number;
  maxBossHealth?: number;
}

export const UI: React.FC<UIProps> = ({ score, health, weapon, coins, bossHealth, maxBossHealth }) => {
  
  // Health is now 0-10. 2 units = 1 Heart.
  const renderHearts = () => {
    const hearts = [];
    // We display 5 hearts total (Max Health 10)
    for (let i = 0; i < 5; i++) {
        const heartValue = (i + 1) * 2;
        let content = '🖤'; // Empty
        let opacity = 'opacity-30';
        
        if (health >= heartValue) {
            content = '❤️'; // Full
            opacity = 'opacity-100';
        } else if (health >= heartValue - 1) {
            content = '💔'; // Half (using broken heart as proxy or css clip)
            // Since we don't have a half-heart emoji that looks perfect universally, 
            // we can simulate it or just use the broken heart. 
            // Let's use a trick: scale a heart or just use opacity.
            // Actually, let's stick to the standard heart but maybe smaller? 
            // Or just 💔 for "Damaged/Half".
            opacity = 'opacity-100';
        }

        hearts.push(
            <div key={i} className={`text-2xl transition-all ${opacity} transform ${content === '💔' ? 'scale-90 animate-pulse' : ''}`}>
                {content}
            </div>
        );
    }
    return hearts;
  };

  return (
    <div className="absolute top-0 left-0 right-0 p-4 pointer-events-none">
      
      {/* Top Bar Container */}
      <div className="flex justify-between items-start w-full">
          
          {/* Left: Player Stats */}
          <div className="flex flex-col gap-2 items-start">
            {/* Health Bar (MK Style Name) */}
            <div className="flex items-center gap-2">
                 <div className="bg-yellow-500 px-2 py-1 rounded text-black font-black text-xs border-2 border-white">POOP</div>
                 <div className="flex gap-1 bg-black/40 p-1 rounded-full">{renderHearts()}</div>
            </div>

            {/* Coins */}
            <div className="flex items-center gap-2 bg-black/50 px-3 py-1 rounded-full border-2 border-yellow-600 w-fit shadow-lg">
                <span className="text-2xl">💩</span>
                <span className="text-yellow-400 font-mono font-bold text-xl">{coins}</span>
            </div>
          </div>

          {/* Center: Score or VS */}
          {bossHealth !== undefined ? (
              <div className="text-red-600 font-black text-4xl animate-pulse drop-shadow-[0_0_10px_rgba(255,0,0,0.8)]">VS</div>
          ) : (
              <div className="bg-black/50 px-6 py-2 rounded-full border-2 border-white text-white font-bold text-xl shadow-lg backdrop-blur-sm">
                {score.toString().padStart(6, '0')}
              </div>
          )}

          {/* Right: Weapon or Boss Health */}
          <div className="flex flex-col items-end w-1/3">
             {bossHealth !== undefined && maxBossHealth ? (
                 <div className="w-full flex flex-col items-end animate-in fade-in slide-in-from-right duration-1000">
                     <div className="bg-red-900 px-2 py-1 rounded text-white font-black text-xs border-2 border-red-500 mb-1">THE PALE PLAGUE</div>
                     <div className="w-full h-6 bg-gray-900 border-2 border-red-600 relative skew-x-[-10deg]">
                         <div 
                            className="h-full bg-red-600 transition-all duration-200"
                            style={{ width: `${(bossHealth / maxBossHealth) * 100}%` }}
                         />
                     </div>
                 </div>
             ) : (
                <div className="flex flex-col items-end">
                    <div className="w-16 h-16 bg-gray-800 border-4 border-gray-600 rounded-lg flex items-center justify-center text-3xl shadow-lg">
                    {weapon === WeaponType.NONE && '👊'}
                    {weapon === WeaponType.SWORD && '🗡️'}
                    {weapon === WeaponType.AXE && '🪓'}
                    {weapon === WeaponType.BOW && '🏹'}
                    </div>
                    <span className="text-white text-xs mt-1 font-bold bg-black/50 px-2 rounded">
                    {weapon === WeaponType.NONE ? 'FISTS' : weapon}
                    </span>
                </div>
             )}
          </div>

      </div>
    </div>
  );
};
