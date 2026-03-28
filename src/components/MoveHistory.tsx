import { motion, AnimatePresence } from 'framer-motion';

interface MoveHistoryEntry {
  san: string;
  fen: string;
  from: string;
  to: string;
  promotion?: string;
}

interface MoveHistoryProps {
  history: MoveHistoryEntry[];
  currentIndex: number;
  onMoveClick?: (index: number) => void;
}

export function MoveHistory({ history, currentIndex, onMoveClick }: MoveHistoryProps) {
  const formattedMoves: { moveNumber: number; white?: string; black?: string }[] = [];

  for (let i = 0; i < history.length; i += 2) {
    formattedMoves.push({
      moveNumber: Math.floor(i / 2) + 1,
      white: history[i]?.san,
      black: history[i + 1]?.san,
    });
  }

  return (
    <div className="bg-wood-dark/80 rounded-lg p-4 h-full flex flex-col">
      <h3 className="text-chess-light font-bold text-lg mb-3 border-b border-wood-primary/50 pb-2">
        Move History
      </h3>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {formattedMoves.length === 0 ? (
          <p className="text-wood-light/60 text-sm italic">No moves yet</p>
        ) : (
          <div className="space-y-1">
            <AnimatePresence mode="popLayout">
              {formattedMoves.map((move, index) => (
                <motion.div
                  key={`${move.moveNumber}-${index}`}
                  className="grid grid-cols-[3rem_1fr_1fr] gap-2 text-sm"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <span className="text-wood-light/60">{move.moveNumber}.</span>
                  <motion.button
                    className={`text-left px-2 py-1 rounded move-history-item text-chess-light
                      ${currentIndex === index * 2 + 1 ? 'active' : ''}`}
                    onClick={() => onMoveClick?.(index * 2)}
                    whileHover={{ backgroundColor: 'rgba(139, 69, 19, 0.3)' }}
                  >
                    {move.white}
                  </motion.button>
                  <motion.button
                    className={`text-left px-2 py-1 rounded move-history-item text-chess-light
                      ${currentIndex === index * 2 + 2 ? 'active' : ''}
                      ${!move.black ? 'text-wood-light/30' : ''}`}
                    onClick={() => move.black && onMoveClick?.(index * 2 + 1)}
                    whileHover={{ backgroundColor: move.black ? 'rgba(139, 69, 19, 0.3)' : 'transparent' }}
                    disabled={!move.black}
                  >
                    {move.black || '...'}
                  </motion.button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
