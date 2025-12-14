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

export function AppProvider({ children }: { children: ReactNode }) {
  const [savedMeals, setSavedMeals] = useState<SavedMeal[]>([]);
  const [pastCravings, setPastCravings] = useState<string[]>([]);
  const [dietaryRestrictions, setDietaryRestrictions] = useState<DietaryRestrictionsData>({
    restrictions: [],
    hasBeenAsked: false,
    hasNoRestrictions: false,
  });

  const loadSavedMeals = async () => {
    const meals = await StorageService.getSavedMeals();
    setSavedMeals(meals);
  };

  const loadPastCravings = async () => {
    const cravings = await StorageService.getPastCravings();
    setPastCravings(cravings);
  };

  const loadDietaryRestrictions = async () => {
    const restrictions = await StorageService.getDietaryRestrictions();
    setDietaryRestrictions(restrictions);
  };

  useEffect(() => {
    loadSavedMeals();
    loadPastCravings();
    loadDietaryRestrictions();
  }, []);

  const addSavedMeal = async (meal: SavedMeal) => {
    await StorageService.saveMeal(meal);
    await loadSavedMeals();
  };

  const removeSavedMeal = async (index: number) => {
    await StorageService.removeMeal(index);
    await loadSavedMeals();
  };

  const addPastCraving = async (craving: string) => {
    await StorageService.savePastCraving(craving);
    await loadPastCravings();
  };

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

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    console.warn('useAppContext must be used within an AppProvider. Returning default context.');
    return {
      savedMeals: [],
      addSavedMeal: async () => {},
      removeSavedMeal: async () => {},
      loadSavedMeals: async () => {},
      pastCravings: [],
      addPastCraving: async () => {},
      dietaryRestrictions: {
        restrictions: [],
        hasBeenAsked: false,
        hasNoRestrictions: false,
      },
      loadDietaryRestrictions: async () => {},
      saveDietaryRestrictions: async () => {},
    };
  }
  return context;
}


