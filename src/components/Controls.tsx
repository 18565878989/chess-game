import { motion } from 'framer-motion';
import { Difficulty, PieceColor } from '../types/chess';

interface ControlsProps {
  onNewGame: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onFlipBoard: () => void;
  onSave: () => void;
  onLoad: () => void;
  onSoundToggle: () => void;
  soundEnabled: boolean;
  difficulty: Difficulty;
  onDifficultyChange: (difficulty: Difficulty) => void;
  playerColor: PieceColor;
  onPlayerColorChange: (color: PieceColor) => void;
  canUndo: boolean;
  hasSavedGame: boolean;
  isAIThinking: boolean;
}

export function Controls({
  onNewGame,
  onUndo,
  onFlipBoard,
  onSave,
  onLoad,
  onSoundToggle,
  soundEnabled,
  difficulty,
  onDifficultyChange,
  playerColor,
  onPlayerColorChange,
  canUndo,
  hasSavedGame,
  isAIThinking,
}: ControlsProps) {
  const ButtonClass =
    'px-4 py-2 bg-wood-primary hover:bg-wood-sienna text-chess-light rounded-lg font-medium transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed';

  const SelectClass =
    'px-3 py-2 bg-wood-dark border border-wood-primary text-chess-light rounded-lg focus:outline-none focus:ring-2 focus:ring-wood-sienna';

  return (
    <div className="bg-wood-dark/80 rounded-lg p-4 space-y-4">
      <div className="flex flex-wrap gap-2">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className={`${ButtonClass} bg-green-700 hover:bg-green-600`}
          onClick={onNewGame}
        >
          New Game
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className={ButtonClass}
          onClick={onUndo}
          disabled={!canUndo || isAIThinking}
        >
          Undo
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className={ButtonClass}
          onClick={onFlipBoard}
        >
          Flip
        </motion.button>
      </div>

      <div className="flex flex-wrap gap-2">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className={ButtonClass}
          onClick={onSave}
        >
          Save
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className={ButtonClass}
          onClick={onLoad}
          disabled={!hasSavedGame}
        >
          Load
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className={`${ButtonClass} ${soundEnabled ? 'bg-blue-600' : 'bg-gray-600'}`}
          onClick={onSoundToggle}
        >
          {soundEnabled ? '🔊' : '🔇'}
        </motion.button>
      </div>

      <div className="space-y-2">
        <label className="block text-chess-light/80 text-sm font-medium">
          AI Difficulty
        </label>
        <select
          value={difficulty}
          onChange={(e) => onDifficultyChange(e.target.value as Difficulty)}
          className={SelectClass}
          disabled={isAIThinking}
        >
          <option value="beginner">Beginner (Random)</option>
          <option value="easy">Easy (Capture)</option>
          <option value="medium">Medium (Minimax 2)</option>
          <option value="hard">Hard (Minimax 4)</option>
        </select>
      </div>

      <div className="space-y-2">
        <label className="block text-chess-light/80 text-sm font-medium">
          Play As
        </label>
        <div className="flex gap-2">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`flex-1 ${ButtonClass} ${playerColor === 'w' ? 'ring-2 ring-yellow-400' : ''}`}
            onClick={() => onPlayerColorChange('w')}
          >
            ♔ White
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`flex-1 ${ButtonClass} ${playerColor === 'b' ? 'ring-2 ring-yellow-400' : ''}`}
            onClick={() => onPlayerColorChange('b')}
          >
            ♚ Black
          </motion.button>
        </div>
      </div>
    </div>
  );
}
