
import React, { useEffect, useRef } from 'react';

interface TypingAreaProps {
  targetText: string;
  userInput: string;
  isActive: boolean;
  activePowerups: string[];
  onInputChange: (value: string) => void;
  onFinish: () => void;
}

export const TypingArea: React.FC<TypingAreaProps> = ({ 
  targetText, 
  userInput, 
  isActive, 
  activePowerups,
  onInputChange, 
  onFinish 
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const progress = Math.min((userInput.length / targetText.length) * 100, 100);
  
  const isPerfectEgoActive = activePowerups.includes('perfect_ego');

  useEffect(() => {
    if (isActive) {
      inputRef.current?.focus();
    }
  }, [isActive]);

  const handleContainerClick = () => {
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      onFinish();
    }
    if (isPerfectEgoActive && e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      const nextChar = targetText[userInput.length];
      if (nextChar) onInputChange(userInput + nextChar);
    }
  };

  const renderChars = () => {
    return targetText.split('').map((char, index) => {
      let colorClass = 'text-slate-600';
      let isCurrent = index === userInput.length;
      
      if (index < userInput.length) {
        colorClass = userInput[index] === char ? 'text-indigo-400' : 'text-red-500 bg-red-500/10 ring-1 ring-red-500/20';
      }

      return (
        <span 
          key={index} 
          className={`${colorClass} transition-all duration-100 relative ${isCurrent && isActive ? 'cursor-active bg-indigo-500/10 ring-1 ring-indigo-500/30' : ''}`}
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      );
    });
  };

  return (
    <div className="w-full space-y-4">
      <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
        <div 
          className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 shadow-[0_0_10px_rgba(99,102,241,0.5)] transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div 
        onClick={handleContainerClick}
        className="relative p-8 bg-slate-900/50 backdrop-blur-md rounded-3xl border border-slate-700 min-h-[200px] cursor-text text-2xl md:text-3xl mono leading-relaxed shadow-xl select-none"
      >
        <input
          ref={inputRef}
          type="text"
          className="absolute opacity-0"
          value={userInput}
          onChange={(e) => !isPerfectEgoActive && onInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          autoFocus
        />
        
        <div className="whitespace-pre-wrap break-words">
          {renderChars()}
        </div>

        {!isActive && userInput.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm rounded-3xl">
            <p className="text-slate-400 text-xs font-black uppercase tracking-[0.3em] animate-pulse">Gõ bất kỳ phím nào để khởi đầu</p>
          </div>
        )}
      </div>
    </div>
  );
};
