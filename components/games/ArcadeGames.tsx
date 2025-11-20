
import React, { useState, useEffect } from 'react';
import Button from '../ui/Button';
import Input from '../ui/Input';

// --- Rock Paper Scissors ---
export const RockPaperScissors: React.FC = () => {
  const choices = ['Rock', 'Paper', 'Scissors'];
  const [playerChoice, setPlayerChoice] = useState<string | null>(null);
  const [computerChoice, setComputerChoice] = useState<string | null>(null);
  const [result, setResult] = useState('');

  const play = (choice: string) => {
    setPlayerChoice(choice);
    const comp = choices[Math.floor(Math.random() * choices.length)];
    setComputerChoice(comp);

    if (choice === comp) setResult("It's a Draw!");
    else if (
      (choice === 'Rock' && comp === 'Scissors') ||
      (choice === 'Paper' && comp === 'Rock') ||
      (choice === 'Scissors' && comp === 'Paper')
    ) setResult("You Win!");
    else setResult("Computer Wins!");
  };

  return (
    <div className="text-center py-6">
      <h2 className="text-xl font-bold mb-4 text-brand-light">Rock, Paper, Scissors</h2>
      <div className="flex justify-center gap-4 mb-6">
        {choices.map(c => (
          <Button key={c} onClick={() => play(c)} variant="secondary" className="text-2xl p-4 h-16 w-16 rounded-full">
            {c === 'Rock' ? '🪨' : c === 'Paper' ? '📄' : '✂️'}
          </Button>
        ))}
      </div>
      {playerChoice && (
        <div className="bg-brand-surface p-4 rounded-lg animate-fade-in">
          <p className="text-lg">You: <span className="font-bold text-brand-gold">{playerChoice}</span> vs CPU: <span className="font-bold text-brand-gold">{computerChoice}</span></p>
          <p className="text-2xl font-bold mt-2">{result}</p>
        </div>
      )}
    </div>
  );
};

// --- Number Guess ---
export const NumberGuess: React.FC = () => {
  const [target, setTarget] = useState(Math.floor(Math.random() * 100) + 1);
  const [guess, setGuess] = useState('');
  const [message, setMessage] = useState('Guess a number between 1 and 100');
  const [attempts, setAttempts] = useState(0);

  const handleGuess = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(guess);
    if (isNaN(num)) return;

    setAttempts(prev => prev + 1);
    if (num === target) setMessage(`Correct! It took you ${attempts + 1} attempts.`);
    else if (num < target) setMessage("Too Low!");
    else setMessage("Too High!");
    setGuess('');
  };

  const reset = () => {
    setTarget(Math.floor(Math.random() * 100) + 1);
    setMessage('Guess a number between 1 and 100');
    setAttempts(0);
    setGuess('');
  };

  return (
    <div className="text-center py-6 max-w-md mx-auto">
      <h2 className="text-xl font-bold mb-2 text-brand-light">Guess the Number</h2>
      <p className="text-brand-gold font-semibold mb-4 h-8">{message}</p>
      <form onSubmit={handleGuess} className="flex gap-2 justify-center mb-4">
        <input 
          type="number" 
          value={guess} 
          onChange={(e) => setGuess(e.target.value)} 
          className="w-24 p-2 bg-brand-surface border border-brand-muted rounded text-center"
          disabled={message.includes('Correct')}
        />
        <Button type="submit" disabled={message.includes('Correct')}>Guess</Button>
      </form>
      {message.includes('Correct') && <Button onClick={reset} variant="secondary">Play Again</Button>}
    </div>
  );
};

// --- Word Scramble ---
export const WordScramble: React.FC = () => {
  const words = ['HEALTH', 'DOCTOR', 'VITAL', 'HEART', 'PULSE', 'NURSE', 'YOGA', 'CALM'];
  const [currentWord, setCurrentWord] = useState('');
  const [scrambled, setScrambled] = useState('');
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState('');

  const newWord = () => {
    const word = words[Math.floor(Math.random() * words.length)];
    setCurrentWord(word);
    setScrambled(word.split('').sort(() => Math.random() - 0.5).join(''));
    setInput('');
    setFeedback('');
  };

  useEffect(() => { newWord() }, []);

  const check = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.toUpperCase() === currentWord) {
      setFeedback('Correct! Next word...');
      setTimeout(newWord, 1500);
    } else {
      setFeedback('Try again!');
    }
  };

  return (
    <div className="text-center py-6 max-w-md mx-auto">
      <h2 className="text-xl font-bold mb-2">Word Scramble</h2>
      <div className="text-3xl font-mono tracking-widest text-brand-gold mb-6">{scrambled}</div>
      <form onSubmit={check} className="flex gap-2 justify-center">
        <input 
          value={input} 
          onChange={(e) => setInput(e.target.value)} 
          className="uppercase w-40 p-2 bg-brand-surface border border-brand-muted rounded text-center" 
          placeholder="Unscramble"
        />
        <Button type="submit">Check</Button>
      </form>
      <p className={`mt-4 font-semibold ${feedback.includes('Correct') ? 'text-green-500' : 'text-red-500'}`}>{feedback}</p>
    </div>
  );
};

// --- Color Match ---
export const ColorMatch: React.FC = () => {
  const colors = ['Red', 'Blue', 'Green', 'Yellow'];
  const cssColors = { Red: 'text-red-500', Blue: 'text-blue-500', Green: 'text-green-500', Yellow: 'text-yellow-500' };
  
  const [score, setScore] = useState(0);
  const [text, setText] = useState('');
  const [color, setColor] = useState('');
  const [timeLeft, setTimeLeft] = useState(30);
  const [gameOver, setGameOver] = useState(false);

  const generate = () => {
    setText(colors[Math.floor(Math.random() * colors.length)]);
    setColor(colors[Math.floor(Math.random() * colors.length)]);
  };

  useEffect(() => { generate(); }, []);

  useEffect(() => {
    if (timeLeft > 0 && !gameOver) {
      const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
      return () => clearInterval(timer);
    } else if (timeLeft === 0) {
      setGameOver(true);
    }
  }, [timeLeft, gameOver]);

  const handleAnswer = (match: boolean) => {
    if (gameOver) return;
    const isMatch = text === color;
    if (match === isMatch) setScore(s => s + 1);
    else setScore(s => Math.max(0, s - 1));
    generate();
  };

  const reset = () => {
    setScore(0);
    setTimeLeft(30);
    setGameOver(false);
    generate();
  };

  return (
    <div className="text-center py-6">
      <h2 className="text-xl font-bold mb-2">Color Match (Stroop Test)</h2>
      <p className="text-xs text-brand-muted mb-4">Does the text match the color of the ink?</p>
      
      {gameOver ? (
        <div>
          <p className="text-2xl font-bold mb-4">Final Score: {score}</p>
          <Button onClick={reset}>Play Again</Button>
        </div>
      ) : (
        <>
          <p className="mb-2 text-brand-muted">Time: {timeLeft}s | Score: {score}</p>
          <div className={`text-5xl font-bold mb-8 ${cssColors[color as keyof typeof cssColors]}`}>{text}</div>
          <div className="flex justify-center gap-4">
            <Button onClick={() => handleAnswer(true)} className="bg-green-600 hover:bg-green-700">Match</Button>
            <Button onClick={() => handleAnswer(false)} className="bg-red-600 hover:bg-red-700">No Match</Button>
          </div>
        </>
      )}
    </div>
  );
};
