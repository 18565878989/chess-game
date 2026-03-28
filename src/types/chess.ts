export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
export type PieceColor = 'w' | 'b';
export type SquareIndex = number;

export interface Piece {
  type: PieceType;
  color: PieceColor;
}

export interface Move {
  from: SquareIndex;
  to: SquareIndex;
  promotion?: PieceType;
}

export interface GameState {
  fen: string;
  history: string[];
  turn: PieceColor;
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  isDraw: boolean;
  lastMove: { from: string; to: string } | null;
  castlingRights: {
    wk: boolean;
    wq: boolean;
    bk: boolean;
    bq: boolean;
  };
  enPassantSquare: SquareIndex | null;
  halfMoveClock: number;
  fullMoveNumber: number;
}

export type Difficulty = 'beginner' | 'easy' | 'medium' | 'hard';

export interface SavedGame {
  fen: string;
  history: string[];
  difficulty: Difficulty;
  playerColor: PieceColor;
  timestamp: number;
}

export interface AIColor {
  engine: Difficulty;
  color: PieceColor;
}
