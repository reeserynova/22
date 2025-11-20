
import React, { useState } from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import TicTacToe from '../components/games/TicTacToe';
import MemoryGame from '../components/games/MemoryGame';
import { BreathingBox, Breathing478, BubblePop } from '../components/games/CalmingGames';
import { RockPaperScissors, NumberGuess, WordScramble, ColorMatch } from '../components/games/ArcadeGames';
import { WhackAMole, SimonSays } from '../components/games/ActiveGames';

type GameType = 
  | 'tictactoe' | 'memory' 
  | 'breathing' | 'breathing478' | 'bubble' 
  | 'rps' | 'numberguess' | 'wordscramble' | 'colormatch' 
  | 'whackamole' | 'simon';

const GamesPage: React.FC = () => {
  const [activeGame, setActiveGame] = useState<GameType | null>(null);

  const renderGame = () => {
    switch (activeGame) {
      case 'tictactoe': return <TicTacToe />;
      case 'memory': return <MemoryGame />;
      case 'breathing': return <BreathingBox />;
      case 'breathing478': return <Breathing478 />;
      case 'bubble': return <BubblePop />;
      case 'rps': return <RockPaperScissors />;
      case 'numberguess': return <NumberGuess />;
      case 'wordscramble': return <WordScramble />;
      case 'colormatch': return <ColorMatch />;
      case 'whackamole': return <WhackAMole />;
      case 'simon': return <SimonSays />;
      default:
        return (
          <div className="space-y-8">
            
            {/* Panic Relief Section - Prominent */}
            <section>
              <div className="flex items-center gap-2 mb-4">
                 <div className="h-8 w-1 bg-blue-400 rounded-full"></div>
                 <h2 className="text-2xl font-semibold text-brand-light">Calm & Grounding</h2>
              </div>
              <p className="text-brand-muted mb-4">Tools designed to help with anxiety, panic attacks, and stress relief.</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <GameButton onClick={() => setActiveGame('breathing')} title="Box Breathing" desc="Guided rhythmic breathing (4-4-4-4)." color="bg-blue-900/30 border-blue-500/30 hover:border-blue-400" icon="🌬️" />
                <GameButton onClick={() => setActiveGame('breathing478')} title="4-7-8 Breath" desc="Deep relaxation & sleep aid." color="bg-teal-900/30 border-teal-500/30 hover:border-teal-400" icon="🧘" />
                <GameButton onClick={() => setActiveGame('bubble')} title="Bubble Pop" desc="Satisfying sensory distraction." color="bg-pink-900/30 border-pink-500/30 hover:border-pink-400" icon="🫧" />
              </div>
            </section>

            {/* Cognitive Distraction */}
            <section>
              <div className="flex items-center gap-2 mb-4">
                 <div className="h-8 w-1 bg-brand-gold rounded-full"></div>
                 <h2 className="text-2xl font-semibold text-brand-light">Quick Distraction</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                 <GameButton onClick={() => setActiveGame('colormatch')} title="Color Match" desc="Stroop test challenge." icon="🎨" />
                 <GameButton onClick={() => setActiveGame('wordscramble')} title="Word Scramble" desc="Unscramble health words." icon="🔤" />
                 <GameButton onClick={() => setActiveGame('whackamole')} title="Whack-A-Mole" desc="Test your reaction time." icon="🔨" />
                 <GameButton onClick={() => setActiveGame('simon')} title="Simon Says" desc="Follow the pattern." icon="💡" />
              </div>
            </section>

            {/* Classic Games */}
            <section>
              <div className="flex items-center gap-2 mb-4">
                 <div className="h-8 w-1 bg-brand-muted rounded-full"></div>
                 <h2 className="text-2xl font-semibold text-brand-light">Classic Arcade</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                 <GameButton onClick={() => setActiveGame('tictactoe')} title="Tic-Tac-Toe" desc="Strategy vs AI." icon="❌" />
                 <GameButton onClick={() => setActiveGame('memory')} title="Memory" desc="Find matching cards." icon="🧠" />
                 <GameButton onClick={() => setActiveGame('rps')} title="Rock Paper Scissors" desc="Classic chance game." icon="✌️" />
                 <GameButton onClick={() => setActiveGame('numberguess')} title="Number Guess" desc="High or Low?" icon="🔢" />
              </div>
            </section>

          </div>
        );
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-brand-light">Wellness Games</h1>
        {activeGame && (
          <Button variant="secondary" onClick={() => setActiveGame(null)}>
            &larr; Back to Menu
          </Button>
        )}
      </div>
      <Card className="min-h-[500px]">
        {renderGame()}
      </Card>
    </div>
  );
};

const GameButton: React.FC<{ title: string, desc: string, onClick: () => void, color?: string, icon: string }> = ({ title, desc, onClick, color, icon }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-start p-4 rounded-lg border transition-all duration-200 text-left h-full hover:scale-[1.02] hover:shadow-lg ${color || 'bg-brand-surface border-brand-muted/20 hover:border-brand-gold'}`}
  >
    <div className="text-3xl mb-2">{icon}</div>
    <h3 className="font-bold text-brand-light text-lg">{title}</h3>
    <p className="text-sm text-brand-muted mt-1">{desc}</p>
  </button>
);

export default GamesPage;
