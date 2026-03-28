import { motion, AnimatePresence } from 'framer-motion';
import { PieceColor, PieceType } from '../types/chess';

interface PromotionDialogProps {
  isOpen: boolean;
  color: PieceColor;
  onSelect: (piece: PieceType) => void;
  onCancel: () => void;
}

const PROMOTION_PIECES: PieceType[] = ['q', 'r', 'b', 'n'];

export function PromotionDialog({ isOpen, color, onSelect, onCancel }: PromotionDialogProps) {
  const pieceSymbols: Record<PieceColor, Record<PieceType, string>> = {
    w: { q: '♕', r: '♖', b: '♗', n: '♘', k: '♔', p: '♙' },
    b: { q: '♛', r: '♜', b: '♝', n: '♞', k: '♚', p: '♟' },
  };

  const pieceNames: Record<PieceType, string> = {
    q: 'Queen',
    r: 'Rook',
    b: 'Bishop',
    n: 'Knight',
    k: 'King',
    p: 'Pawn',
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 bg-black/60 flex items-center justify-center z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onCancel}
        >
          <motion.div
            className="bg-wood-dark border-4 border-wood-primary rounded-xl p-6 shadow-2xl"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-chess-light text-xl font-bold mb-4 text-center">
              Promote Pawn
            </h3>
            <div className="grid grid-cols-4 gap-3">
              {PROMOTION_PIECES.map((pieceType) => (
                <motion.button
                  key={pieceType}
                  className="w-16 h-16 bg-wood-primary hover:bg-wood-sienna rounded-lg flex flex-col items-center justify-center transition-colors"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onSelect(pieceType)}
                >
                  <span
                    className={`text-4xl ${color === 'w' ? 'text-white' : 'text-gray-900'}`}
                  >
                    {pieceSymbols[color][pieceType]}
                  </span>
                  <span className="text-xs text-chess-light/70 mt-1">
                    {pieceNames[pieceType]}
                  </span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
