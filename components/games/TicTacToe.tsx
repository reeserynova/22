
import React, { useState, useEffect } from 'react';
import Button from '../ui/Button';

type Player = 'X' | 'O' | null;

const calculateWinner = (squares: Player[]): Player => {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
    [0, 4, 8], [2, 4, 6],             // diagonals
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
  }
  return null;
};

const TicTacToe: React.FC = () => {
  const [board, setBoard] = useState<Player[]>(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const winner = calculateWinner(board);
  const isBoardFull = board.every(square => square !== null);

  const handleClick = (i: number) => {
    if (winner || board[i]) return;
    const newBoard = board.slice();
    newBoard[i] = 'X';
    setBoard(newBoard);
    setIsXNext(false);
  };

  // AI's turn
  useEffect(() => {
    if (!isXNext && !winner && !isBoardFull) {
      const timeout = setTimeout(() => {
        const availableSquares = board
          .map((sq, index) => (sq === null ? index : null))
          .filter(val => val !== null);
        
        if (availableSquares.length > 0) {
          const randomMove = availableSquares[Math.floor(Math.random() * availableSquares.length)] as number;
          const newBoard = board.slice();
          newBoard[randomMove] = 'O';
          setBoard(newBoard);
          setIsXNext(true);
        }
      }, 500); // AI "thinks" for a moment
      return () => clearTimeout(timeout);
    }
  }, [isXNext, board, winner, isBoardFull]);

  const handleRestart = () => {
    setBoard(Array(9).fill(null));
    setIsXNext(true);
  };

  const renderSquare = (i: number) => {
    const value = board[i];
    const colorClass = value === 'X' ? 'text-brand-gold' : 'text-green-400';
    return (
      <button
        className={`w-20 h-20 sm:w-24 sm:h-24 bg-brand-dark rounded-md flex items-center justify-center text-4xl font-bold transition-colors ${
          !value ? 'hover:bg-brand-surface/50' : ''
        } ${colorClass}`}
        onClick={() => handleClick(i)}
        aria-label={`Square ${i + 1}: ${value || 'Empty'}`}
      >
        {value}
      </button>
    );
  };

  let status;
  if (winner) {
    status = `Winner: ${winner}`;
  } else if (isBoardFull) {
    status = 'Draw!';
  } else {
    status = `Your Turn (X)`;
  }

  return (
    <div className="flex flex-col items-center">
      <h2 className="text-2xl font-bold text-brand-light mb-4">Tic-Tac-Toe</h2>
      <p className="text-brand-muted mb-4 h-6">{status}</p>
      <div className="grid grid-cols-3 gap-2">
        {Array(9).fill(null).map((_, i) => renderSquare(i))}
      </div>
      <Button onClick={handleRestart} className="mt-6">
        Restart Game
      </Button>
    </div>
  );
};

export default TicTacToe;
