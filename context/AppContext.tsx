/**
 * AppContext - Global application state management
 * Provides saved meals, past cravings, and dietary restrictions to all components
 */
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { SavedMeal, DietaryRestrictionsData } from '../types';
import { StorageService } from '../services/storageService';

interface AppContextType {
  savedMeals: SavedMeal[];
  addSavedMeal: (meal: SavedMeal) => Promise<void>;
  removeSavedMeal: (index: number) => Promise<void>;
  loadSavedMeals: () => Promise<void>;
  pastCravings: string[];
  addPastCraving: (craving: string) => Promise<void>;
  dietaryRestrictions: DietaryRestrictionsData;
  loadDietaryRestrictions: () => Promise<void>;
  saveDietaryRestrictions: (data: DietaryRestrictionsData) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const defaultContext: AppContextType = {
  savedMeals: [],
  addSavedMeal: async () => Promise.resolve(),
  removeSavedMeal: async () => Promise.resolve(),
  loadSavedMeals: async () => Promise.resolve(),
  pastCravings: [],
  addPastCraving: async () => Promise.resolve(),
  dietaryRestrictions: {
    restrictions: [],
    hasBeenAsked: false,
    hasNoRestrictions: false,
  },
  loadDietaryRestrictions: async () => Promise.resolve(),
  saveDietaryRestrictions: async () => Promise.resolve(),
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [savedMeals, setSavedMeals] = useState<SavedMeal[]>([]);
  const [pastCravings, setPastCravings] = useState<string[]>([]);
  const [dietaryRestrictions, setDietaryRestrictions] = useState<DietaryRestrictionsData>({
    restrictions: [],
    hasBeenAsked: false,
    hasNoRestrictions: false,
  });

  // Load saved meals from storage
  const loadSavedMeals = async () => {
    const meals = await StorageService.getSavedMeals();
    setSavedMeals(meals);
  };

  // Load past cravings from storage
  const loadPastCravings = async () => {
    const cravings = await StorageService.getPastCravings();
    setPastCravings(cravings);
  };

  // Load dietary restrictions from storage
  const loadDietaryRestrictions = async () => {
    const restrictions = await StorageService.getDietaryRestrictions();
    setDietaryRestrictions(restrictions);
  };

  // Load all persisted data on mount
  useEffect(() => {
    loadSavedMeals();
    loadPastCravings();
    loadDietaryRestrictions();
  }, []);

  // Save meal and reload list
  const addSavedMeal = async (meal: SavedMeal) => {
    await StorageService.saveMeal(meal);
    await loadSavedMeals();
  };

  // Remove meal and reload list
  const removeSavedMeal = async (index: number) => {
    await StorageService.removeMeal(index);
    await loadSavedMeals();
  };

  // Save craving and reload list
  const addPastCraving = async (craving: string) => {
    await StorageService.savePastCraving(craving);
    await loadPastCravings();
  };

  // Save dietary restrictions and reload
  const saveDietaryRestrictions = async (data: DietaryRestrictionsData) => {
    await StorageService.saveDietaryRestrictions(data);
    await loadDietaryRestrictions();
  };

  return (
    <AppContext.Provider
      value={{
        savedMeals,
        addSavedMeal,
        removeSavedMeal,
        loadSavedMeals,
        pastCravings,
        addPastCraving,
        dietaryRestrictions,
        loadDietaryRestrictions,
        saveDietaryRestrictions,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

/**
 * Hook to access app context
 * Returns default context if used outside AppProvider
 */
export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    console.warn('useAppContext must be used within an AppProvider. Returning default context.');
    return defaultContext;
  }
  return context;
}

