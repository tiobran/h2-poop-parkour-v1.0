import React from 'react';

interface Props {
  score: number;
  onRestart: () => void;
}

export const GameOver: React.FC<Props> = ({ score, onRestart }) => {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-red-900/80 backdrop-blur-md z-20">
      <div className="text-center transform transition-all animate-bounce-small">
        <h1 className="text-6xl font-black text-white mb-4 border-text-black">WASTED</h1>
        <p className="text-2xl text-yellow-300 mb-8">Final Score: {score}</p>
        <button 
          onClick={onRestart}
          className="px-8 py-3 bg-white text-red-900 font-bold text-lg rounded-full hover:bg-gray-200 transition-colors shadow-xl"
        >
          TRY AGAIN
        </button>
      </div>
    </div>
  );
};