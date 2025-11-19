import React from 'react';

interface Props {
  onStart: () => void;
}

export const MainMenu: React.FC<Props> = ({ onStart }) => {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/80 backdrop-blur-sm z-10">
      <div className="text-center p-8 border-4 border-yellow-500 rounded-xl bg-gray-900 shadow-[0_0_50px_rgba(234,179,8,0.3)]">
        <h1 className="text-5xl font-black text-yellow-400 mb-2 drop-shadow-lg tracking-tighter">
          POOP PARKOUR
        </h1>
        <h2 className="text-xl text-blue-400 mb-8 font-bold tracking-widest">URBAN LEGEND</h2>
        
        <div className="mb-8 text-gray-300 text-sm space-y-2">
          <p>Use <span className="text-white bg-gray-700 px-1 rounded">←</span> <span className="text-white bg-gray-700 px-1 rounded">→</span> to run</p>
          <p>Use <span className="text-white bg-gray-700 px-1 rounded">↑</span> to jump</p>
          <p>Use <span className="text-white bg-gray-700 px-2 rounded">SPACE</span> to attack cockroaches</p>
        </div>

        <button 
          onClick={onStart}
          className="px-8 py-4 bg-yellow-500 hover:bg-yellow-400 text-black font-black text-xl rounded shadow-lg transform hover:scale-105 transition-all active:scale-95"
        >
          START JUMPING
        </button>
      </div>
    </div>
  );
};