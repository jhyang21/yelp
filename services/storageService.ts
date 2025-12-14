import AsyncStorage from '@react-native-async-storage/async-storage';
import { SavedMeal, DietaryRestrictionsData } from '../types';
import { STORAGE_KEYS } from '../constants/config';

export class StorageService {
  static async saveMeal(meal: SavedMeal): Promise<void> {
    try {
      const meals = await this.getSavedMeals();
      meals.push(meal);
      await AsyncStorage.setItem(STORAGE_KEYS.SAVED_MEALS, JSON.stringify(meals));
    } catch (error) {
      console.error('Error saving meal:', error);
      throw error;
    }
  }

  static async getSavedMeals(): Promise<SavedMeal[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.SAVED_MEALS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting saved meals:', error);
      return [];
    }
  }

  static async removeMeal(index: number): Promise<void> {
    try {
      const meals = await this.getSavedMeals();
      meals.splice(index, 1);
      await AsyncStorage.setItem(STORAGE_KEYS.SAVED_MEALS, JSON.stringify(meals));
    } catch (error) {
      console.error('Error removing meal:', error);
      throw error;
    }
  }

  static async savePastCraving(craving: string): Promise<void> {
    try {
      const cravings = await this.getPastCravings();
      if (!cravings.includes(craving)) {
        cravings.unshift(craving);
        // Keep only last 10
        const limited = cravings.slice(0, 10);
        await AsyncStorage.setItem(STORAGE_KEYS.PAST_CRAVINGS, JSON.stringify(limited));
      }
    } catch (error) {
      console.error('Error saving past craving:', error);
    }
  }

  static async getPastCravings(): Promise<string[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.PAST_CRAVINGS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting past cravings:', error);
      return [];
    }
  }

  static async getDietaryRestrictions(): Promise<DietaryRestrictionsData> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.DIETARY_RESTRICTIONS);
      if (data) {
        return JSON.parse(data);
      }
      return {
        restrictions: [],
        hasBeenAsked: false,
        hasNoRestrictions: false,
      };
    } catch (error) {
      console.error('Error getting dietary restrictions:', error);
      return {
        restrictions: [],
        hasBeenAsked: false,
        hasNoRestrictions: false,
      };
    }
  }

  static async saveDietaryRestrictions(data: DietaryRestrictionsData): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.DIETARY_RESTRICTIONS, JSON.stringify(data));
    } catch (error) {
      console.error('Error saving dietary restrictions:', error);
      throw error;
    }
  }
}



