import { useState, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Square } from 'chess.js';
import { Board } from './components/Board';
import { MoveHistory } from './components/MoveHistory';
import { Controls } from './components/Controls';
import { PromotionDialog } from './components/PromotionDialog';
import { GameStatus } from './components/GameStatus';
import { useChessGame } from './hooks/useChessGame';
import { useAI } from './hooks/useAI';
import { useSound } from './hooks/useSound';
import { useStorage } from './hooks/useStorage';
import { Difficulty, PieceColor } from './types/chess';

function App() {
  const [playerColor, setPlayerColor] = useState<PieceColor>('w');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [isFlipped, setIsFlipped] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const { playSound, toggleSound } = useSound();
  const { saveGame, loadGame, clearSavedGame, hasSavedGame } = useStorage();

  const {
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
    chess,
  } = useChessGame(playerColor, difficulty);

  const handleAIMove = useCallback(
    (from: Square, to: Square, promotion?: string) => {
      const success = makeMove(from, to, promotion as 'q' | 'r' | 'b' | 'n' | undefined);
      if (success && soundEnabled) {
        const isCapture = chess.get(to) !== null;
        const isCastling =
          chess.get(from)?.type === 'k' && Math.abs(from.charCodeAt(0) - to.charCodeAt(0)) === 2;

        if (isCastling) {
          playSound('castling');
        } else if (isCapture) {
          playSound('capture');
        } else {
          playSound('move');
        }
      }
    },
    [makeMove, soundEnabled, playSound, chess]
  );

  const { isThinking } = useAI(chess, difficulty, playerColor === 'w' ? 'b' : 'w', handleAIMove);

  useEffect(() => {
    if (gameOver && soundEnabled) {
      playSound('gameOver');
    }
  }, [gameOver, soundEnabled, playSound]);

  useEffect(() => {
    if (isCheck && !gameOver && soundEnabled) {
      playSound('check');
    }
  }, [isCheck, gameOver, soundEnabled, playSound]);

  const handleSquareClick = useCallback(
    (square: Square) => {
      if (turn !== playerColor) return;
      if (isThinking) return;

      const piece = chess.get(square);
      const isSelected = selectedSquare === square;

      if (isSelected) {
        selectSquare(square);
        return;
      }

      if (selectedSquare) {
        const moves = getValidMovesForSquare(selectedSquare);
        const isValidTarget = moves.includes(square);

        if (isValidTarget) {
          const movesVerbose = chess.moves({
            square: selectedSquare,
            verbose: true,
          });
          const promotionMove = movesVerbose.find(
            (m: { to: Square; promotion?: string }) =>
              m.to === square && m.promotion
          );

          if (promotionMove) {
            handlePromotion('q');
          } else {
            const success = makeMove(selectedSquare, square);
            if (success) {
              if (soundEnabled) {
                const isCapture = chess.get(square) !== null;
                playSound(isCapture ? 'capture' : 'move');
              }
            }
          }
        } else {
          if (piece && piece.color === playerColor) {
            selectSquare(square);
          } else {
            selectSquare(square);
          }
        }
      } else {
        if (piece && piece.color === playerColor) {
          selectSquare(square);
          playSound('click');
        }
      }
    },
    [
      turn,
      playerColor,
      isThinking,
      chess,
      selectedSquare,
      getValidMovesForSquare,
      makeMove,
      selectSquare,
      handlePromotion,
      soundEnabled,
      playSound,
    ]
  );

  const handleNewGame = useCallback(() => {
    resetGame();
    clearSavedGame();
    playSound('click');
  }, [resetGame, clearSavedGame, playSound]);

  const handleUndo = useCallback(() => {
    if (canUndo()) {
      undoMove();
      playSound('click');
    }
  }, [canUndo, undoMove, playSound]);

  const handleFlipBoard = useCallback(() => {
    setIsFlipped((prev) => !prev);
    playSound('click');
  }, [playSound]);

  const handleSave = useCallback(() => {
    const state = getGameState();
    const success = saveGame(state.fen, state.history, difficulty, playerColor);
    if (success) {
      playSound('click');
    }
  }, [getGameState, saveGame, difficulty, playerColor, playSound]);

  const handleLoad = useCallback(() => {
    const saved = loadGame();
    if (saved) {
      loadFEN(saved.fen);
      setDifficulty(saved.difficulty);
      setPlayerColor(saved.playerColor);
      playSound('click');
    }
  }, [loadGame, loadFEN, playSound]);

  const handleSoundToggle = useCallback(() => {
    const enabled = toggleSound();
    setSoundEnabled(enabled);
  }, [toggleSound]);

  const handleDifficultyChange = useCallback(
    (newDifficulty: Difficulty) => {
      setDifficulty(newDifficulty);
      playSound('click');
    },
    [playSound]
  );

  const handlePlayerColorChange = useCallback(
    (newColor: PieceColor) => {
      setPlayerColor(newColor);
      if (newColor === 'b') {
        setIsFlipped(true);
      } else {
        setIsFlipped(false);
      }
      playSound('click');
    },
    [playSound]
  );

  return (
    <div className="min-h-screen bg-wood-dark flex flex-col items-center justify-center p-4">
      <motion.h1
        className="text-4xl font-bold text-chess-light mb-6 tracking-wider"
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        ♔ Royal Chess ♚
      </motion.h1>

      <div className="flex flex-col lg:flex-row gap-6 w-full max-w-6xl">
        <div className="flex flex-col items-center gap-4">
          <GameStatus
            turn={turn}
            isCheck={isCheck}
            isCheckmate={isCheckmate}
            isStalemate={isStalemate}
            isDraw={isDraw}
            playerColor={playerColor}
            isAIThinking={isThinking}
          />

          <div className="w-full max-w-[500px]">
            <Board
              board={board}
              selectedSquare={selectedSquare}
              validMoves={validMoves}
              lastMove={lastMove}
              kingInCheck={kingInCheck}
              onSquareClick={handleSquareClick}
              isFlipped={isFlipped}
            />
          </div>
        </div>

        <div className="flex flex-col gap-4 lg:w-80">
          <Controls
            onNewGame={handleNewGame}
            onUndo={handleUndo}
            onRedo={() => {}}
            onFlipBoard={handleFlipBoard}
            onSave={handleSave}
            onLoad={handleLoad}
            onSoundToggle={handleSoundToggle}
            soundEnabled={soundEnabled}
            difficulty={difficulty}
            onDifficultyChange={handleDifficultyChange}
            playerColor={playerColor}
            onPlayerColorChange={handlePlayerColorChange}
            canUndo={canUndo()}
            hasSavedGame={hasSavedGame()}
            isAIThinking={isThinking}
          />

          <div className="flex-1 min-h-[300px] max-h-[500px]">
            <MoveHistory history={moveHistory} currentIndex={-1} />
          </div>
        </div>
      </div>

      <PromotionDialog
        isOpen={!!pendingPromotion}
        color={playerColor}
        onSelect={handlePromotion}
        onCancel={cancelPromotion}
      />
    </div>
  );
}

export default App;
