import { motion } from 'framer-motion';
import { PIECE_SYMBOLS } from '../utils/chess';

interface PieceProps {
  piece: string;
  isDragging?: boolean;
  onClick?: () => void;
  style?: React.CSSProperties;
}

export function Piece({ piece, isDragging, onClick, style }: PieceProps) {
  const symbol = PIECE_SYMBOLS[piece] || '';

  const isWhite = piece.startsWith('w');
  const textColor = isWhite
    ? 'text-white'
    : 'text-gray-900';

  return (
    <motion.div
      className={`chess-piece ${isDragging ? 'dragging' : ''} ${textColor} cursor-pointer select-none flex items-center justify-center`}
      onClick={onClick}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      style={style}
    >
      {symbol}
    </motion.div>
  );
}
