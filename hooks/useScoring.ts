import { useState, useCallback } from 'react';
import { UserPreference } from '../types';
import { ScoringService } from '../services/scoringService';

export function useScoring() {
  const [preference, setPreference] = useState<UserPreference>(
    ScoringService.createEmptyPreference()
  );
  const [history, setHistory] = useState<UserPreference[]>([]);

  const applyScore = useCallback((scoreUpdate: Partial<UserPreference>) => {
    setPreference((current) => {
      setHistory((prev) => [...prev, current]);
      return ScoringService.applyScore(current, scoreUpdate);
    });
  }, []);

  const setCraving = useCallback((craving: string) => {
    setPreference((current) => {
      setHistory((prev) => [...prev, current]);
      const withCraving = { ...current, craving };
      return ScoringService.applyCravingBoost(withCraving, craving);
    });
  }, []);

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

  const reset = useCallback(() => {
    setPreference(ScoringService.createEmptyPreference());
    setHistory([]);
  }, []);

  const getSummary = useCallback(() => {
    return ScoringService.generatePreferenceSummary(preference);
  }, [preference]);

  return {
    preference,
    applyScore,
    setCraving,
    undoLast,
    reset,
    getSummary,
  };
}



