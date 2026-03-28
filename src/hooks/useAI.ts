import { useState, useCallback, useRef, useEffect } from 'react';
import { Chess, Square } from 'chess.js';
import { Difficulty, PieceColor } from '../types/chess';
import { getAIMove } from '../utils/ai';

interface AIState {
  isThinking: boolean;
  lastMove: { from: Square; to: Square; promotion?: string } | null;
}

export function useAI(
  chess: Chess,
  difficulty: Difficulty,
  aiColor: PieceColor,
  onAIMove: (from: Square, to: Square, promotion?: string) => void
) {
  const [aiState, setAIState] = useState<AIState>({
    isThinking: false,
    lastMove: null,
  });

  const thinkingTimeoutRef = useRef<number | null>(null);

  const makeAIMove = useCallback(() => {
    if (chess.turn() !== aiColor) return;
    if (chess.isGameOver()) return;

    setAIState((prev) => ({ ...prev, isThinking: true }));

    const thinkTime = difficulty === 'hard' ? 1500 : difficulty === 'medium' ? 800 : 300;

    thinkingTimeoutRef.current = window.setTimeout(() => {
      const move = getAIMove(chess, difficulty);

      if (move) {
        setAIState({
          isThinking: false,
          lastMove: {
            from: move.from,
            to: move.to,
            promotion: move.promotion,
          },
        });
        onAIMove(move.from, move.to, move.promotion);
      } else {
        setAIState((prev) => ({ ...prev, isThinking: false }));
      }
    }, thinkTime);
  }, [chess, difficulty, aiColor, onAIMove]);

  useEffect(() => {
    return () => {
      if (thinkingTimeoutRef.current) {
        clearTimeout(thinkingTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (chess.turn() === aiColor && !chess.isGameOver()) {
      makeAIMove();
    }
  }, [chess.fen(), aiColor, aiColor, chess, makeAIMove]);

  const cancelThinking = useCallback(() => {
    if (thinkingTimeoutRef.current) {
      clearTimeout(thinkingTimeoutRef.current);
      setAIState((prev) => ({ ...prev, isThinking: false }));
    }
  }, []);

  return { ...aiState, makeAIMove, cancelThinking };
}
