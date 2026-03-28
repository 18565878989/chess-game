import { useState, useCallback, useRef } from 'react';
import { Chess, Square, Move } from 'chess.js';
import { Difficulty, PieceColor, PieceType, GameState } from '../types/chess';
import { cloneChess, getBoardArray } from '../utils/chess';

interface MoveHistoryEntry {
  san: string;
  fen: string;
  from: Square;
  to: Square;
  promotion?: PieceType;
}

export function useChessGame(playerColor: PieceColor, _difficulty: Difficulty) {
  const chessRef = useRef<Chess>(new Chess());
  const [board, setBoard] = useState<(string | null)[][]>(() =>
    getBoardArray(chessRef.current)
  );
  const [turn, setTurn] = useState<PieceColor>('w');
  const [isCheck, setIsCheck] = useState(false);
  const [isCheckmate, setIsCheckmate] = useState(false);
  const [isStalemate, setIsStalemate] = useState(false);
  const [isDraw, setIsDraw] = useState(false);
  const [lastMove, setLastMove] = useState<{ from: Square; to: Square } | null>(null);
  const [moveHistory, setMoveHistory] = useState<MoveHistoryEntry[]>([]);
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [validMoves, setValidMoves] = useState<Square[]>([]);
  const [pendingPromotion, setPendingPromotion] = useState<{
    from: Square;
    to: Square;
  } | null>(null);
  const [kingInCheck, setKingInCheck] = useState<Square | null>(null);
  const [gameOver, setGameOver] = useState(false);

  const updateBoard = useCallback(() => {
    setBoard(getBoardArray(cloneChess(chessRef.current)));
    setTurn(chessRef.current.turn());
    setIsCheck(chessRef.current.isCheck());
    setIsCheckmate(chessRef.current.isCheckmate());
    setIsStalemate(chessRef.current.isStalemate());
    setIsDraw(chessRef.current.isDraw());
    setGameOver(
      chessRef.current.isCheckmate() ||
        chessRef.current.isStalemate() ||
        chessRef.current.isDraw()
    );

    if (chessRef.current.isCheck()) {
      const boardData = chessRef.current.board();
      const color = chessRef.current.turn();
      for (let rank = 0; rank < 8; rank++) {
        for (let file = 0; file < 8; file++) {
          const piece = boardData[rank][file];
          if (piece && piece.type === 'k' && piece.color === color) {
            setKingInCheck(`${'abcdefgh'[file]}${rank + 1}` as Square);
            break;
          }
        }
      }
    } else {
      setKingInCheck(null);
    }
  }, []);

  const resetGame = useCallback(() => {
    chessRef.current = new Chess();
    setBoard(getBoardArray(chessRef.current));
    setTurn('w');
    setIsCheck(false);
    setIsCheckmate(false);
    setIsStalemate(false);
    setIsDraw(false);
    setLastMove(null);
    setMoveHistory([]);
    setSelectedSquare(null);
    setValidMoves([]);
    setPendingPromotion(null);
    setKingInCheck(null);
    setGameOver(false);
  }, []);

  const loadFEN = useCallback((fen: string) => {
    try {
      chessRef.current = new Chess(fen);
      setBoard(getBoardArray(chessRef.current));
      setTurn(chessRef.current.turn());
      setIsCheck(chessRef.current.isCheck());
      setIsCheckmate(chessRef.current.isCheckmate());
      setIsStalemate(chessRef.current.isStalemate());
      setIsDraw(chessRef.current.isDraw());
      setGameOver(chessRef.current.isGameOver());
      setLastMove(null);
      setMoveHistory([]);
      setSelectedSquare(null);
      setValidMoves([]);
      setPendingPromotion(null);
    } catch (e) {
      console.error('Invalid FEN:', e);
    }
  }, []);

  const makeMove = useCallback(
    (from: Square, to: Square, promotion?: PieceType) => {
      if (gameOver) return false;

      const moveResult = chessRef.current.move({ from, to, promotion });
      if (!moveResult) return false;

      const newHistory: MoveHistoryEntry = {
        san: moveResult.san,
        fen: chessRef.current.fen(),
        from,
        to,
        promotion: moveResult.promotion,
      };

      setMoveHistory((prev) => [...prev, newHistory]);
      setLastMove({ from, to });

      updateBoard();
      return true;
    },
    [gameOver, updateBoard]
  );

  const undoMove = useCallback(() => {
    const undone = chessRef.current.undo();
    if (!undone) return false;

    setMoveHistory((prev) => prev.slice(0, -1));
    setLastMove(null);
    updateBoard();
    return true;
  }, [updateBoard]);

  const selectSquare = useCallback(
    (square: Square) => {
      if (gameOver) return;
      if (chessRef.current.turn() !== playerColor) return;

      const piece = chessRef.current.get(square);
      const isSelected = selectedSquare === square;

      if (isSelected) {
        setSelectedSquare(null);
        setValidMoves([]);
        return;
      }

      if (selectedSquare) {
        const moves = chessRef.current.moves({
          square: selectedSquare,
          verbose: true,
        }) as Move[];

        const isValidTarget = moves.some((m) => m.to === square);

        if (isValidTarget) {
          const promotionMove = moves.find(
            (m) => m.to === square && m.promotion
          );

          if (promotionMove) {
            setPendingPromotion({
              from: selectedSquare,
              to: square,
            });
          } else {
            makeMove(selectedSquare, square);
          }

          setSelectedSquare(null);
          setValidMoves([]);
          return;
        }
      }

      if (piece && piece.color === playerColor) {
        setSelectedSquare(square);
        const moves = chessRef.current.moves({
          square,
          verbose: true,
        }) as Move[];
        setValidMoves(moves.map((m) => m.to));
      } else {
        setSelectedSquare(null);
        setValidMoves([]);
      }
    },
    [gameOver, playerColor, selectedSquare, makeMove]
  );

  const handlePromotion = useCallback(
    (pieceType: PieceType) => {
      if (!pendingPromotion) return;

      makeMove(pendingPromotion.from, pendingPromotion.to, pieceType);
      setPendingPromotion(null);
    },
    [pendingPromotion, makeMove]
  );

  const cancelPromotion = useCallback(() => {
    setPendingPromotion(null);
  }, []);

  const getValidMovesForSquare = useCallback((square: Square): Square[] => {
    if (selectedSquare === square) return validMoves;
    return chessRef.current
      .moves({ square, verbose: true })
      .map((m: Move) => m.to);
  }, [selectedSquare, validMoves]);

  const canUndo = useCallback(() => {
    return moveHistory.length > 0;
  }, [moveHistory.length]);

  const getGameState = useCallback((): GameState => {
    const fen = chessRef.current.fen();
    const fenParts = fen.split(' ');
    const castling = fenParts[2] || '-';
    const enPassant = fenParts[3] || '-';

    return {
      fen,
      history: moveHistory.map((m) => m.san),
      turn: chessRef.current.turn(),
      isCheck: chessRef.current.isCheck(),
      isCheckmate: chessRef.current.isCheckmate(),
      isStalemate: chessRef.current.isStalemate(),
      isDraw: chessRef.current.isDraw(),
      lastMove,
      castlingRights: {
        wk: castling.includes('K'),
        wq: castling.includes('Q'),
        bk: castling.includes('k'),
        bq: castling.includes('q'),
      },
      enPassantSquare: enPassant !== '-'
        ? (parseInt(enPassant[1]) * 8 + enPassant.charCodeAt(0) - 'a'.charCodeAt(0))
        : null,
      halfMoveClock: parseInt(fenParts[4]) || 0,
      fullMoveNumber: parseInt(fenParts[5]) || 1,
    };
  }, [lastMove, moveHistory]);

  return {
    board,
    turn,
    isCheck,
    isCheckmate,
    isStalemate,
    isDraw,
    lastMove,
    moveHistory,
    selectedSquare,
    validMoves,
    pendingPromotion,
    kingInCheck,
    gameOver,
    selectSquare,
    makeMove,
    undoMove,
    resetGame,
    loadFEN,
    handlePromotion,
    cancelPromotion,
    getValidMovesForSquare,
    canUndo,
    getGameState,
    chess: chessRef.current,
  };
}
