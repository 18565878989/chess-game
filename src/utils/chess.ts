import { Chess, Square } from 'chess.js';

export const PIECE_SYMBOLS: Record<string, string> = {
  'wK': '♔', 'wQ': '♕', 'wR': '♖', 'wB': '♗', 'wN': '♘', 'wP': '♙',
  'bK': '♚', 'bQ': '♛', 'bR': '♜', 'bB': '♝', 'bN': '♞', 'bP': '♟',
};

export const PIECE_VALUES: Record<string, number> = {
  'p': 100,
  'n': 320,
  'b': 330,
  'r': 500,
  'q': 900,
  'k': 20000,
};

export const FILE_NAMES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
export const RANK_NAMES = ['1', '2', '3', '4', '5', '6', '7', '8'];

export function squareToCoords(square: Square): { file: number; rank: number } {
  const file = square.charCodeAt(0) - 'a'.charCodeAt(0);
  const rank = parseInt(square[1]) - 1;
  return { file, rank };
}

export function coordsToSquare(file: number, rank: number): Square {
  return `${FILE_NAMES[file]}${RANK_NAMES[rank]}` as Square;
}

export function squareToIndex(square: Square): number {
  const { file, rank } = squareToCoords(square);
  return rank * 8 + file;
}

export function indexToSquare(index: number): Square {
  const file = index % 8;
  const rank = Math.floor(index / 8);
  return coordsToSquare(file, rank);
}

export function getSquareColor(square: Square): 'light' | 'dark' {
  const { file, rank } = squareToCoords(square);
  return (file + rank) % 2 === 0 ? 'dark' : 'light';
}

export function getMoveNotation(
  chess: Chess,
  from: Square,
  to: Square,
  promotion?: string
): string {
  const move = { from, to, promotion };
  return chess.move(move)?.san || '';
}

export function createChessInstance(fen?: string): Chess {
  return new Chess(fen);
}

export function cloneChess(chess: Chess): Chess {
  return new Chess(chess.fen());
}

export function getBoardArray(chess: Chess): (string | null)[][] {
  const board: (string | null)[][] = [];
  const boardData = chess.board();

  for (let rank = 7; rank >= 0; rank--) {
    const row: (string | null)[] = [];
    for (let file = 0; file < 8; file++) {
      const piece = boardData[rank][file];
      if (piece) {
        row.push(piece.color + piece.type.toUpperCase());
      } else {
        row.push(null);
      }
    }
    board.push(row);
  }

  return board;
}

export { Chess };
