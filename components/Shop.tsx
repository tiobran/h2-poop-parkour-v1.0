
import React from 'react';
import { WeaponType } from '../types';
import { SHOP_PRICES } from '../constants';
import { playSound } from '../utils/sound';

interface Props {
  coins: number;
  setCoins: (c: number) => void;
  health: number;
  setHealth: (h: number) => void;
  setWeapon: (w: WeaponType) => void;
  currentWeapon: WeaponType;
  onResume: () => void;
}

export const Shop: React.FC<Props> = ({ 
  coins, setCoins, health, setHealth, setWeapon, currentWeapon, onResume 
}) => {

  const buy = (cost: number, action: () => void) => {
    if (coins >= cost) {
      setCoins(coins - cost);
      action();
      playSound('powerup');
    } else {
      playSound('hurt'); // Error sound
    }
  };

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/80 backdrop-blur-sm z-30">
      <div className="bg-gray-900 border-4 border-yellow-500 p-8 rounded-xl shadow-2xl w-[600px]">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-4xl font-black text-yellow-400 tracking-tighter">GOLDEN THRONE SHOP</h2>
          <div className="flex items-center gap-2 text-2xl text-white bg-gray-800 px-4 py-2 rounded">
            <span>💩</span>
            <span className="text-yellow-400 font-mono">{coins}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          
          {/* Health */}
          <button 
            onClick={() => buy(SHOP_PRICES.HEAL, () => setHealth(Math.min(health + 1, 5)))}
            disabled={health >= 5}
            className={`p-4 border-2 rounded-lg flex flex-col items-center transition-all ${health >= 5 ? 'border-gray-700 opacity-50' : 'border-red-500 bg-red-900/20 hover:bg-red-900/40'}`}
          >
            <span className="text-3xl mb-2">❤️</span>
            <span className="text-white font-bold">Heal +1</span>
            <span className="text-yellow-400 text-sm mt-1">{SHOP_PRICES.HEAL} Coins</span>
          </button>

          {/* Sword */}
          <button 
            onClick={() => buy(SHOP_PRICES.SWORD, () => setWeapon(WeaponType.SWORD))}
            disabled={currentWeapon === WeaponType.SWORD}
            className={`p-4 border-2 rounded-lg flex flex-col items-center transition-all ${currentWeapon === WeaponType.SWORD ? 'border-green-500 bg-green-900/20' : 'border-gray-500 hover:bg-gray-800'}`}
          >
            <span className="text-3xl mb-2">🗡️</span>
            <span className="text-white font-bold">Sword</span>
            <span className="text-yellow-400 text-sm mt-1">{SHOP_PRICES.SWORD} Coins</span>
          </button>

          {/* Axe */}
          <button 
            onClick={() => buy(SHOP_PRICES.AXE, () => setWeapon(WeaponType.AXE))}
            disabled={currentWeapon === WeaponType.AXE}
            className={`p-4 border-2 rounded-lg flex flex-col items-center transition-all ${currentWeapon === WeaponType.AXE ? 'border-green-500 bg-green-900/20' : 'border-gray-500 hover:bg-gray-800'}`}
          >
            <span className="text-3xl mb-2">🪓</span>
            <span className="text-white font-bold">Axe</span>
            <span className="text-yellow-400 text-sm mt-1">{SHOP_PRICES.AXE} Coins</span>
          </button>

          {/* Bow */}
          <button 
            onClick={() => buy(SHOP_PRICES.BOW, () => setWeapon(WeaponType.BOW))}
            disabled={currentWeapon === WeaponType.BOW}
            className={`p-4 border-2 rounded-lg flex flex-col items-center transition-all ${currentWeapon === WeaponType.BOW ? 'border-green-500 bg-green-900/20' : 'border-gray-500 hover:bg-gray-800'}`}
          >
            <span className="text-3xl mb-2">🏹</span>
            <span className="text-white font-bold">Bow</span>
            <span className="text-yellow-400 text-sm mt-1">{SHOP_PRICES.BOW} Coins</span>
          </button>

        </div>

        <button 
          onClick={() => { playSound('click'); onResume(); }}
          className="w-full py-4 bg-yellow-500 hover:bg-yellow-400 text-black font-black text-xl rounded shadow-lg transform active:scale-95 transition-all"
        >
          RESUME PARKOUR
        </button>
      </div>
    </div>
  );
};
