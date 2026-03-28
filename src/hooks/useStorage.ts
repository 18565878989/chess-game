import { useCallback } from 'react';
import { SavedGame, Difficulty, PieceColor } from '../types/chess';

const STORAGE_KEY = 'royal-chess-save';

export function useStorage() {
  const saveGame = useCallback(
    (fen: string, history: string[], difficulty: Difficulty, playerColor: PieceColor): boolean => {
      try {
        const gameData: SavedGame = {
          fen,
          history,
          difficulty,
          playerColor,
          timestamp: Date.now(),
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(gameData));
        return true;
      } catch (e) {
        console.error('Failed to save game:', e);
        return false;
      }
    },
    []
  );

  const loadGame = useCallback((): SavedGame | null => {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) return null;

      const gameData = JSON.parse(data) as SavedGame;

      if (!gameData.fen || !gameData.history || !gameData.difficulty || !gameData.playerColor) {
        return null;
      }

      return gameData;
    } catch (e) {
      console.error('Failed to load game:', e);
      return null;
    }
  }, []);

  const clearSavedGame = useCallback((): boolean => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      return true;
    } catch (e) {
      console.error('Failed to clear saved game:', e);
      return false;
    }
  }, []);

  const hasSavedGame = useCallback((): boolean => {
    try {
      return localStorage.getItem(STORAGE_KEY) !== null;
    } catch (e) {
      return false;
    }
  }, []);

  return { saveGame, loadGame, clearSavedGame, hasSavedGame };
}
