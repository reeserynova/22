
import React, { useState, useEffect } from 'react';
import Button from '../ui/Button';

// --- Whack-A-Mole ---
export const WhackAMole: React.FC = () => {
  const [score, setScore] = useState(0);
  const [activeMole, setActiveMole] = useState<number | null>(null);
  
  useEffect(() => {
    const interval = setInterval(() => {
      const random = Math.floor(Math.random() * 9);
      setActiveMole(random);
    }, 1000); // Mole moves every second
    return () => clearInterval(interval);
  }, []);

  const whack = (index: number) => {
    if (index === activeMole) {
      setScore(s => s + 10);
      setActiveMole(null); // Hide immediately on hit
    } else {
      setScore(s => Math.max(0, s - 5));
    }
  };

  return (
    <div className="text-center py-6">
        <h2 className="text-xl font-bold mb-4">Whack-A-Mole</h2>
        <p className="mb-4 font-mono text-brand-gold">Score: {score}</p>
        <div className="grid grid-cols-3 gap-4 max-w-xs mx-auto">
            {Array(9).fill(null).map((_, i) => (
                <button
                    key={i}
                    onClick={() => whack(i)}
                    className={`h-20 w-20 rounded-full border-4 transition-all duration-100 ${
                        activeMole === i 
                        ? 'bg-brand-gold border-white transform scale-110' 
                        : 'bg-brand-dark border-brand-muted'
                    }`}
                >
                    {activeMole === i ? '🐹' : ''}
                </button>
            ))}
        </div>
    </div>
  );
};

// --- Simon Says ---
export const SimonSays: React.FC = () => {
  const colors = ['red', 'green', 'blue', 'yellow'];
  const [sequence, setSequence] = useState<string[]>([]);
  const [userStep, setUserStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [flash, setFlash] = useState('');
  const [message, setMessage] = useState('Press Start to Play');

  const addStep = () => {
    const color = colors[Math.floor(Math.random() * 4)];
    const newSeq = [...sequence, color];
    setSequence(newSeq);
    playSequence(newSeq);
    setUserStep(0);
    setMessage(`Watch sequence (Level ${newSeq.length})`);
  };

  const playSequence = async (seq: string[]) => {
    setIsPlaying(true);
    for (const color of seq) {
      await new Promise(r => setTimeout(r, 500));
      setFlash(color);
      await new Promise(r => setTimeout(r, 500));
      setFlash('');
    }
    setIsPlaying(false);
    setMessage('Your turn!');
  };

  const handlePress = (color: string) => {
    if (isPlaying) return;
    
    setFlash(color);
    setTimeout(() => setFlash(''), 200);

    if (color === sequence[userStep]) {
      if (userStep === sequence.length - 1) {
        setMessage('Correct! Next level...');
        setTimeout(addStep, 1000);
      } else {
        setUserStep(s => s + 1);
      }
    } else {
      setMessage('Game Over! Try Again.');
      setSequence([]);
    }
  };

  const startGame = () => {
    setSequence([]);
    setTimeout(addStep, 500);
  };

  const btnClass = (color: string) => `
    w-24 h-24 rounded-lg border-4 border-transparent transition-all duration-100
    ${color === 'red' ? 'bg-red-600' : color === 'green' ? 'bg-green-600' : color === 'blue' ? 'bg-blue-600' : 'bg-yellow-500'}
    ${flash === color ? 'brightness-150 scale-105 border-white' : 'opacity-80'}
  `;

  return (
    <div className="text-center py-6">
      <h2 className="text-xl font-bold mb-4">Simon Says</h2>
      <p className="mb-6 h-6 text-brand-muted">{message}</p>
      
      <div className="grid grid-cols-2 gap-4 max-w-xs mx-auto mb-6">
        {colors.map(c => (
          <button key={c} onClick={() => handlePress(c)} className={btnClass(c)} />
        ))}
      </div>
      
      {sequence.length === 0 && <Button onClick={startGame}>Start Game</Button>}
    </div>
  );
};
