import { Square } from 'chess.js';

interface MoveHistoryItem {
  san: string;
  fen: string;
  from: Square;
  to: Square;
}

export function movesToAlgebraic(history: MoveHistoryItem[]): string[] {
  return history.map((item, index) => {
    const moveNumber = Math.floor(index / 2) + 1;
    const isBlack = index % 2 === 1;

    if (isBlack) {
      return `${moveNumber}... ${item.san}`;
    }
    return `${moveNumber}. ${item.san}`;
  });
}

export function formatMoveNumber(moveIndex: number): string {
  return `${Math.floor(moveIndex / 2) + 1}${moveIndex % 2 === 0 ? '.' : '...'}`;
}

export function getMoveFromHistory(
  history: MoveHistoryItem[],
  moveIndex: number
): { from: Square; to: Square } | null {
  if (moveIndex < 0 || moveIndex >= history.length) {
    return null;
  }

  const item = history[moveIndex];
  return { from: item.from, to: item.to };
}

export function parseFEN(fen: string): {
  position: string;
  turn: string;
  castling: string;
  enPassant: string;
  halfmove: string;
  fullmove: string;
} | null {
  const parts = fen.split(' ');
  if (parts.length !== 6) return null;

  return {
    position: parts[0],
    turn: parts[1],
    castling: parts[2],
    enPassant: parts[3],
    halfmove: parts[4],
    fullmove: parts[5],
  };
}
