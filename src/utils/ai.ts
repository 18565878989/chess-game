import { Chess, Square, Move } from 'chess.js';
import { Difficulty, PieceColor } from '../types/chess';
import { PIECE_VALUES } from './chess';

interface AIMove {
  from: Square;
  to: Square;
  promotion?: string;
  score: number;
}

export function getRandomMove(chess: Chess): AIMove | null {
  const moves = chess.moves({ verbose: true });
  if (moves.length === 0) return null;

  const randomMove = moves[Math.floor(Math.random() * moves.length)];
  return {
    from: randomMove.from,
    to: randomMove.to,
    promotion: randomMove.promotion,
    score: 0,
  };
}

export function getBestCapture(chess: Chess): AIMove | null {
  const moves = chess.moves({ verbose: true });
  if (moves.length === 0) return null;

  let bestMove: AIMove | null = null;
  let bestScore = -Infinity;

  for (const move of moves) {
    const targetPiece = chess.get(move.to);
    if (!targetPiece) continue;

    const score = PIECE_VALUES[targetPiece.type] || 0;
    if (score > bestScore) {
      bestScore = score;
      bestMove = {
        from: move.from,
        to: move.to,
        promotion: move.promotion,
        score,
      };
    }
  }

  if (bestMove && Math.random() > 0.3) {
    return bestMove;
  }

  return getRandomMove(chess);
}

function evaluateBoard(chess: Chess): number {
  const board = chess.board();
  let score = 0;

  for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
      const piece = board[rank][file];
      if (piece) {
        const value = PIECE_VALUES[piece.type] || 0;
        const positionalBonus = getPositionalBonus(piece.type, rank, file, piece.color);
        score += piece.color === 'w' ? value + positionalBonus : -(value + positionalBonus);
      }
    }
  }

  return score;
}

function getPositionalBonus(type: string, rank: number, file: number, color: PieceColor): number {
  const centerFiles = [3, 4];
  const centerRanks = [3, 4];

  let bonus = 0;

  if (centerFiles.includes(file)) {
    bonus += 10;
  }
  if (centerRanks.includes(rank)) {
    bonus += 10;
  }

  if (type === 'p') {
    if (color === 'w') {
      bonus += rank * 5;
    } else {
      bonus += (7 - rank) * 5;
    }
  }

  if (type === 'n') {
    if (centerFiles.includes(file) && centerRanks.includes(rank)) {
      bonus += 25;
    }
  }

  return bonus;
}

function minimax(
  chess: Chess,
  depth: number,
  alpha: number,
  beta: number,
  isMaximizing: boolean
): number {
  if (depth === 0 || chess.isGameOver()) {
    return evaluateBoard(chess);
  }

  const moves = chess.moves({ verbose: true }) as Move[];

  if (isMaximizing) {
    let maxEval = -Infinity;
    for (const move of moves) {
      chess.move(move);
      const evalScore = minimax(chess, depth - 1, alpha, beta, false);
      chess.undo();
      maxEval = Math.max(maxEval, evalScore);
      alpha = Math.max(alpha, evalScore);
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of moves) {
      chess.move(move);
      const evalScore = minimax(chess, depth - 1, alpha, beta, true);
      chess.undo();
      minEval = Math.min(minEval, evalScore);
      beta = Math.min(beta, evalScore);
      if (beta <= alpha) break;
    }
    return minEval;
  }
}

function getBestMoveMinimax(chess: Chess, depth: number): AIMove | null {
  const moves = chess.moves({ verbose: true }) as Move[];
  if (moves.length === 0) return null;

  const isMaximizing = chess.turn() === 'w';
  let bestMove: AIMove | null = null;
  let bestScore = isMaximizing ? -Infinity : Infinity;

  for (const move of moves) {
    chess.move(move);
    const score = minimax(chess, depth - 1, -Infinity, Infinity, !isMaximizing);
    chess.undo();

    if (isMaximizing && score > bestScore) {
      bestScore = score;
      bestMove = {
        from: move.from,
        to: move.to,
        promotion: move.promotion,
        score,
      };
    } else if (!isMaximizing && score < bestScore) {
      bestScore = score;
      bestMove = {
        from: move.from,
        to: move.to,
        promotion: move.promotion,
        score,
      };
    }
  }

  return bestMove || getRandomMove(chess);
}

export function getAIMove(chess: Chess, difficulty: Difficulty): AIMove | null {
  const level = difficulty;

  switch (level) {
    case 'beginner':
      return getRandomMove(chess);
    case 'easy':
      if (Math.random() > 0.6) {
        return getBestCapture(chess);
      }
      return getRandomMove(chess);
    case 'medium':
      return getBestMoveMinimax(chess, 2);
    case 'hard':
      return getBestMoveMinimax(chess, 4);
    default:
      return getRandomMove(chess);
  }
}

export function isAIMoving(
  chess: Chess,
  _difficulty: Difficulty,
  aiColor: PieceColor
): boolean {
  return chess.turn() === aiColor;
}
