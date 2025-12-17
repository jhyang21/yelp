/**
 * StorageService - Handles persistent storage using AsyncStorage
 * Manages saved meals, past cravings, and dietary restrictions
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SavedMeal, DietaryRestrictionsData } from '../types';
import { STORAGE_KEYS } from '../constants/config';

export class StorageService {
  /**
   * Save a meal to storage, appending to existing list
   */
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

  /**
   * Retrieve all saved meals from storage
   */
  static async getSavedMeals(): Promise<SavedMeal[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.SAVED_MEALS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting saved meals:', error);
      return [];
    }
  }

  /**
   * Remove a meal at the specified index
   */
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

  /**
   * Save a past craving to storage, keeping only the last 10
   */
  static async savePastCraving(craving: string): Promise<void> {
    try {
      const cravings = await this.getPastCravings();
      if (!cravings.includes(craving)) {
        cravings.unshift(craving);
        // Limit to last 10 cravings
        const limited = cravings.slice(0, 10);
        await AsyncStorage.setItem(STORAGE_KEYS.PAST_CRAVINGS, JSON.stringify(limited));
      }
    } catch (error) {
      console.error('Error saving past craving:', error);
    }
  }

  /**
   * Retrieve past cravings from storage
   */
  static async getPastCravings(): Promise<string[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.PAST_CRAVINGS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting past cravings:', error);
      return [];
    }
  }

  /**
   * Retrieve dietary restrictions from storage with default values
   */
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

  /**
   * Save dietary restrictions to storage
   */
  static async saveDietaryRestrictions(data: DietaryRestrictionsData): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.DIETARY_RESTRICTIONS, JSON.stringify(data));
    } catch (error) {
      console.error('Error saving dietary restrictions:', error);
      throw error;
    }
  }
}



