import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Square as ChessSquare } from 'chess.js';
import { Square } from './Square';
import { getSquareColor } from '../utils/chess';

interface BoardProps {
  board: (string | null)[][];
  selectedSquare: ChessSquare | null;
  validMoves: ChessSquare[];
  lastMove: { from: ChessSquare; to: ChessSquare } | null;
  kingInCheck: ChessSquare | null;
  onSquareClick: (square: ChessSquare) => void;
  isFlipped: boolean;
}

export function Board({
  board,
  selectedSquare,
  validMoves,
  lastMove,
  kingInCheck,
  onSquareClick,
  isFlipped,
}: BoardProps) {
  const [draggedSquare, setDraggedSquare] = useState<ChessSquare | null>(null);

  const handleDragStart = useCallback((square: ChessSquare) => {
    setDraggedSquare(square);
  }, []);

  const handleDragEnd = useCallback(
    (square: ChessSquare) => {
      if (draggedSquare && draggedSquare !== square) {
        onSquareClick(draggedSquare);
      }
      setDraggedSquare(null);
    },
    [draggedSquare, onSquareClick]
  );

  const displayBoard = isFlipped ? [...board].reverse().map(row => [...row].reverse()) : board;

  return (
    <motion.div
      className="board-flip relative bg-wood-primary p-2 rounded-lg shadow-board"
      animate={{ rotate: isFlipped ? 180 : 0 }}
      transition={{ duration: 0.5, ease: 'easeInOut' }}
    >
      <div className="grid grid-cols-8 grid-rows-8 w-full aspect-square border-4 border-wood-primary rounded overflow-hidden shadow-inner">
        {displayBoard.map((row, rowIndex) =>
          row.map((piece, colIndex) => {
            const actualRow = isFlipped ? 7 - rowIndex : rowIndex;
            const actualCol = isFlipped ? 7 - colIndex : colIndex;
            const square = `${'abcdefgh'[actualCol]}${actualRow + 1}` as ChessSquare;
            const isLight = getSquareColor(square) === 'light';
            const isSelected = selectedSquare === square;
            const isValidMove = validMoves.includes(square);
            const isLastMoveSquare =
              lastMove && (lastMove.from === square || lastMove.to === square);
            const isInCheck = kingInCheck === square;

            return (
              <Square
                key={square}
                square={square}
                piece={piece}
                isLight={isLight}
                isSelected={isSelected}
                isValidMove={isValidMove}
                isLastMove={!!isLastMoveSquare}
                isInCheck={isInCheck}
                onSquareClick={onSquareClick}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                isFlipped={isFlipped}
                row={rowIndex}
                col={colIndex}
              />
            );
          })
        )}
      </div>
    </motion.div>
  );
}
