/**
 * useScoring - Hook for managing user preference scoring state
 * Provides functions to apply scores, undo changes, and generate summaries
 */
import { useState, useCallback } from 'react';
import { UserPreference } from '../types';
import { ScoringService } from '../services/scoringService';

export function useScoring() {
  const [preference, setPreference] = useState<UserPreference>(
    ScoringService.createEmptyPreference()
  );
  const [history, setHistory] = useState<UserPreference[]>([]);

  /**
   * Apply score update and save current state to history for undo
   */
  const applyScore = useCallback((scoreUpdate: Partial<UserPreference>) => {
    setPreference((current) => {
      // Save current state to history before updating
      setHistory((prev) => [...prev, current]);
      return ScoringService.applyScore(current, scoreUpdate);
    });
  }, []);

  /**
   * Undo last score update by restoring previous state from history
   */
  const undoLast = useCallback(() => {
    setHistory((prev) => {
      if (prev.length === 0) return prev;
      const newHistory = [...prev];
      const lastState = newHistory.pop();
      if (lastState) {
        setPreference(lastState);
      }
      return newHistory;
    });
  }, []);

  /**
   * Reset preference to empty state and clear history
   */
  const reset = useCallback(() => {
    setPreference(ScoringService.createEmptyPreference());
    setHistory([]);
  }, []);

  /**
   * Generate human-readable summary of current preferences
   */
  const getSummary = useCallback(() => {
    return ScoringService.generatePreferenceSummary(preference);
  }, [preference]);

  return {
    preference,
    applyScore,
    undoLast,
    reset,
    getSummary,
  };
}


