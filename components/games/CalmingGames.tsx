
import React, { useState, useEffect } from 'react';
import Button from '../ui/Button';

// --- Breathing Box Game (4-4-4-4) ---
export const BreathingBox: React.FC = () => {
  const [phase, setPhase] = useState<'Inhale' | 'Hold' | 'Exhale'>('Inhale');
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const cycle = async () => {
      // Inhale (4s)
      setPhase('Inhale');
      setScale(1.5);
      await new Promise(r => setTimeout(r, 4000));
      
      // Hold (4s)
      setPhase('Hold');
      await new Promise(r => setTimeout(r, 4000));
      
      // Exhale (4s)
      setPhase('Exhale');
      setScale(1);
      await new Promise(r => setTimeout(r, 4000));
    };

    cycle(); // Start immediately
    const interval = setInterval(cycle, 12000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center py-8">
      <h2 className="text-2xl font-bold text-brand-light mb-6">Box Breathing</h2>
      <p className="text-brand-muted mb-8 text-center max-w-md">
        Follow the circle. Breathe in deeply, hold, and release slowly. This helps regulate your heart rate during moments of anxiety.
      </p>
      
      <div className="relative flex items-center justify-center w-64 h-64">
        <div 
          className="absolute w-40 h-40 rounded-full bg-brand-gold/30 blur-xl transition-all duration-[4000ms] ease-in-out"
          style={{ transform: `scale(${scale})` }}
        />
        <div 
          className="w-40 h-40 rounded-full border-4 border-brand-gold flex items-center justify-center transition-all duration-[4000ms] ease-in-out z-10"
          style={{ transform: `scale(${scale})` }}
        >
          <span className="text-xl font-bold text-brand-light">{phase}</span>
        </div>
      </div>
    </div>
  );
};

// --- 4-7-8 Relaxing Breath ---
export const Breathing478: React.FC = () => {
  const [phase, setPhase] = useState<'Inhale (4s)' | 'Hold (7s)' | 'Exhale (8s)'>('Inhale (4s)');
  const [scale, setScale] = useState(1);
  const [instruction, setInstruction] = useState('Breathe in through your nose');

  useEffect(() => {
    let isActive = true;

    const runCycle = async () => {
      if (!isActive) return;
      
      // Inhale 4s
      setPhase('Inhale (4s)');
      setInstruction('Breathe in quietly through the nose');
      setScale(1.5);
      await new Promise(r => setTimeout(r, 4000));

      if (!isActive) return;

      // Hold 7s
      setPhase('Hold (7s)');
      setInstruction('Hold your breath');
      // Scale stays expanded
      await new Promise(r => setTimeout(r, 7000));

      if (!isActive) return;

      // Exhale 8s
      setPhase('Exhale (8s)');
      setInstruction('Exhale completely through the mouth');
      setScale(1);
      await new Promise(r => setTimeout(r, 8000));

      if (isActive) runCycle();
    };

    runCycle();

    return () => { isActive = false; };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center py-8">
      <h2 className="text-2xl font-bold text-brand-light mb-2">4-7-8 Relaxing Breath</h2>
      <p className="text-brand-muted mb-8 text-center max-w-md">
        A natural tranquilizer for the nervous system. Perfect for high anxiety or preparing for sleep.
      </p>
      
      <div className="relative flex items-center justify-center w-64 h-64 mb-8">
        {/* Outer Glow */}
        <div 
          className="absolute w-40 h-40 rounded-full bg-teal-500/30 blur-xl transition-all ease-in-out"
          style={{ 
            transform: `scale(${scale})`,
            transitionDuration: phase.includes('Inhale') ? '4000ms' : phase.includes('Exhale') ? '8000ms' : '0ms'
          }}
        />
        {/* Main Circle */}
        <div 
          className="w-40 h-40 rounded-full border-4 border-teal-500 flex items-center justify-center transition-all ease-in-out z-10 bg-brand-surface"
          style={{ 
            transform: `scale(${scale})`,
            transitionDuration: phase.includes('Inhale') ? '4000ms' : phase.includes('Exhale') ? '8000ms' : '0ms'
          }}
        >
          <span className="text-xl font-bold text-brand-light text-center px-2">{phase}</span>
        </div>
      </div>
      
      <p className="text-lg font-medium text-teal-400 animate-pulse text-center">{instruction}</p>
    </div>
  );
};

// --- Bubble Pop Game ---
export const BubblePop: React.FC = () => {
  interface Bubble {
    id: number;
    top: number;
    left: number;
    size: number;
    color: string;
  }

  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [score, setScore] = useState(0);

  const addBubble = () => {
    const colors = ['bg-blue-400', 'bg-pink-400', 'bg-brand-gold', 'bg-green-400', 'bg-purple-400'];
    const newBubble: Bubble = {
      id: Date.now(),
      top: Math.random() * 80 + 10,
      left: Math.random() * 80 + 10,
      size: Math.random() * 40 + 40,
      color: colors[Math.floor(Math.random() * colors.length)]
    };
    setBubbles(prev => [...prev, newBubble]);
  };

  useEffect(() => {
    const interval = setInterval(() => {
      if (bubbles.length < 15) addBubble();
    }, 1000);
    return () => clearInterval(interval);
  }, [bubbles]);

  const popBubble = (id: number) => {
    setBubbles(prev => prev.filter(b => b.id !== id));
    setScore(prev => prev + 1);
  };

  return (
    <div className="flex flex-col items-center w-full h-[400px] relative overflow-hidden bg-brand-surface/30 rounded-lg border border-brand-muted/10">
      <div className="absolute top-4 left-4 z-10">
        <h3 className="text-xl font-bold">Popped: {score}</h3>
        <p className="text-xs text-brand-muted">Click bubbles to pop them. Relax, there's no timer.</p>
      </div>
      
      {bubbles.map(bubble => (
        <button
          key={bubble.id}
          onClick={() => popBubble(bubble.id)}
          className={`absolute rounded-full ${bubble.color} opacity-70 hover:opacity-100 transition-transform active:scale-90 shadow-lg flex items-center justify-center animate-pulse`}
          style={{
            top: `${bubble.top}%`,
            left: `${bubble.left}%`,
            width: `${bubble.size}px`,
            height: `${bubble.size}px`,
            animationDuration: '3s'
          }}
        >
           <div className="w-2 h-2 bg-white rounded-full opacity-50 absolute top-2 right-3"></div>
        </button>
      ))}
    </div>
  );
};