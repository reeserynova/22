
import React, { useState, useEffect } from 'react';
import Button from '../ui/Button';

const EMOJIS = ['🧠', '🩺', '💊', '❤️', '🚑', '🧬', '🩹', '🔬'];

interface Card {
  id: number;
  value: string;
  isFlipped: boolean;
  isMatched: boolean;
}

const generateCards = (): Card[] => {
  const deck = [...EMOJIS, ...EMOJIS];
  return deck
    .sort(() => Math.random() - 0.5)
    .map((value, index) => ({
      id: index,
      value,
      isFlipped: false,
      isMatched: false,
    }));
};

const MemoryGame: React.FC = () => {
  const [cards, setCards] = useState<Card[]>(generateCards());
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [isGameWon, setIsGameWon] = useState(false);

  useEffect(() => {
    if (flippedCards.length === 2) {
      const [firstIndex, secondIndex] = flippedCards;
      const firstCard = cards[firstIndex];
      const secondCard = cards[secondIndex];

      if (firstCard.value === secondCard.value) {
        // Match
        const newCards = cards.map(card =>
          card.id === firstCard.id || card.id === secondCard.id
            ? { ...card, isMatched: true }
            : card
        );
        setCards(newCards);
        setFlippedCards([]);
      } else {
        // No match
        const timeout = setTimeout(() => {
          const newCards = cards.map(card =>
            card.id === firstCard.id || card.id === secondCard.id
              ? { ...card, isFlipped: false }
              : card
          );
          setCards(newCards);
          setFlippedCards([]);
        }, 1000);
        return () => clearTimeout(timeout);
      }
    }
  }, [flippedCards, cards]);

  useEffect(() => {
    if (cards.length > 0 && cards.every(card => card.isMatched)) {
      setIsGameWon(true);
    }
  }, [cards]);

  const handleCardClick = (index: number) => {
    if (flippedCards.length === 2 || cards[index].isFlipped) return;

    const newCards = cards.map((card, i) =>
      i === index ? { ...card, isFlipped: true } : card
    );
    setCards(newCards);
    setFlippedCards([...flippedCards, index]);

    if (flippedCards.length === 1) {
        setMoves(moves + 1);
    }
  };

  const restartGame = () => {
    setCards(generateCards());
    setFlippedCards([]);
    setMoves(0);
    setIsGameWon(false);
  };

  return (
    <div className="flex flex-col items-center">
      <h2 className="text-2xl font-bold text-brand-light mb-2">Memory Game</h2>
      <p className="text-brand-muted mb-4 h-6">Moves: {moves}</p>
      
      {isGameWon ? (
        <div className="text-center my-10">
            <p className="text-3xl font-bold text-brand-gold mb-2">You Won!</p>
            <p className="text-brand-muted">Excellent memory!</p>
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-2 sm:gap-4">
            {cards.map((card, index) => (
            <button
                key={card.id}
                onClick={() => handleCardClick(index)}
                disabled={card.isFlipped}
                className={`w-16 h-16 sm:w-20 sm:h-20 rounded-lg flex items-center justify-center text-3xl sm:text-4xl transition-transform duration-300 transform-style-3d ${
                card.isFlipped ? 'rotate-y-180' : ''
                }`}
                style={{ transform: card.isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
                aria-label={card.isFlipped ? `Card with ${card.value}` : 'Hidden card'}
            >
                <div className={`absolute w-full h-full backface-hidden flex items-center justify-center rounded-lg ${card.isMatched ? 'bg-green-500/20' : 'bg-brand-dark'}`}>
                    {card.isFlipped && <span>{card.value}</span>}
                </div>
                 <div className="absolute w-full h-full backface-hidden rotate-y-180 flex items-center justify-center rounded-lg bg-brand-gold">
                    <span>{card.value}</span>
                </div>
            </button>
            ))}
        </div>
      )}

      <Button onClick={restartGame} className="mt-6">
        {isGameWon ? 'Play Again' : 'Restart Game'}
      </Button>
      <style>{`
        .transform-style-3d { transform-style: preserve-3d; }
        .rotate-y-180 { transform: rotateY(180deg); }
        .backface-hidden { backface-visibility: hidden; }
      `}</style>
    </div>
  );
};

export default MemoryGame;
