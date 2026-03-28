import { motion } from 'framer-motion';
import { Square as ChessSquare } from 'chess.js';
import { Piece } from './Piece';

interface SquareProps {
  square: ChessSquare;
  piece: string | null;
  isLight: boolean;
  isSelected: boolean;
  isValidMove: boolean;
  isLastMove: boolean;
  isInCheck: boolean;
  onSquareClick: (square: ChessSquare) => void;
  onDragStart?: (square: ChessSquare) => void;
  onDragEnd?: (square: ChessSquare) => void;
  isFlipped: boolean;
  row: number;
  col: number;
}

export function Square({
  square,
  piece,
  isLight,
  isSelected,
  isValidMove,
  isLastMove,
  isInCheck,
  onSquareClick,
  onDragStart,
  onDragEnd,
  isFlipped,
  row,
  col,
}: SquareProps) {
  const bgColor = isLight ? 'bg-chess-light' : 'bg-chess-dark';

  let highlightClass = '';
  if (isSelected) highlightClass = 'square-highlight selected';
  else if (isInCheck) highlightClass = 'square-highlight check';
  else if (isLastMove) highlightClass = 'square-highlight last-move';

  const showValidIndicator = isValidMove && !piece;
  const showValidCapture = isValidMove && piece;

  const displayRow = isFlipped ? row : 7 - row;
  const displayCol = isFlipped ? 7 - col : col;
  const showFileLabel = row === (isFlipped ? 7 : 0);
  const showRankLabel = col === (isFlipped ? 0 : 7);

  return (
    <motion.div
      className={`relative ${bgColor} ${highlightClass} w-full h-full flex items-center justify-center
        ${!isSelected && isValidMove ? 'cursor-pointer' : 'cursor-pointer'}`}
      onClick={() => onSquareClick(square)}
      onMouseDown={() => onDragStart?.(square)}
      onMouseUp={() => onDragEnd?.(square)}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      {showValidIndicator && (
        <motion.div
          className="absolute w-[25%] h-[25%] bg-green-500/50 rounded-full"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 300 }}
        />
      )}

      {showValidCapture && (
        <motion.div
          className="absolute inset-0 border-4 border-green-500/50 rounded-sm"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        />
      )}

      {piece && (
        <Piece piece={piece} onClick={() => onSquareClick(square)} />
      )}

      {showFileLabel && (
        <div
          className={`absolute bottom-0.5 ${isFlipped ? 'left-0.5' : 'right-0.5'} text-xs ${
            isLight ? 'text-chess-dark' : 'text-chess-light'
          } font-bold opacity-70`}
        >
          {'abcdefgh'[displayCol]}
        </div>
      )}

      {showRankLabel && (
        <div
          className={`absolute top-0.5 ${isFlipped ? 'right-0.5' : 'left-0.5'} text-xs ${
            isLight ? 'text-chess-dark' : 'text-chess-light'
          } font-bold opacity-70`}
        >
          {'12345678'[displayRow]}
        </div>
      )}
    </motion.div>
  );
}
