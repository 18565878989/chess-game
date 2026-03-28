import { motion } from 'framer-motion';
import { PieceColor } from '../types/chess';

interface GameStatusProps {
  turn: PieceColor;
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  isDraw: boolean;
  playerColor: PieceColor;
  isAIThinking: boolean;
}

export function GameStatus({
  turn,
  isCheck,
  isCheckmate,
  isStalemate,
  isDraw,
  playerColor,
  isAIThinking,
}: GameStatusProps) {
  const getStatusMessage = () => {
    if (isCheckmate) {
      if (turn === playerColor) {
        return { message: 'Checkmate! You lose.', color: 'text-red-400' };
      }
      return { message: 'Checkmate! You win!', color: 'text-green-400' };
    }
    if (isStalemate) {
      return { message: 'Stalemate! Draw.', color: 'text-yellow-400' };
    }
    if (isDraw) {
      return { message: 'Draw!', color: 'text-yellow-400' };
    }
    if (isCheck) {
      if (turn === playerColor) {
        return { message: 'You are in check!', color: 'text-red-400' };
      }
      return { message: 'AI is in check!', color: 'text-green-400' };
    }
    return null;
  };

  const status = getStatusMessage();

  if (isAIThinking) {
    return (
      <motion.div
        className="bg-wood-dark/80 rounded-lg p-4 flex items-center gap-3"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <motion.div
          className="w-6 h-6 border-2 border-chess-light border-t-transparent rounded-full"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        />
        <span className="text-chess-light font-medium">AI is thinking...</span>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="bg-wood-dark/80 rounded-lg p-4"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex items-center gap-3">
        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center text-2xl ${
            turn === 'w' ? 'bg-white' : 'bg-gray-900'
          }`}
        >
          {turn === 'w' ? '♔' : '♚'}
        </div>
        <div>
          <p className="text-chess-light font-medium">
            {turn === playerColor ? 'Your Turn' : "AI's Turn"}
          </p>
          {status && (
            <p className={`text-sm font-bold ${status.color}`}>{status.message}</p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
