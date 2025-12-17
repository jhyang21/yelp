/**
 * Application configuration constants
 */

// Backend API base URL from environment variable
// Should be a reachable URL (avoid localhost for mobile devices)
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL;

// AsyncStorage keys for persistent data
export const STORAGE_KEYS = {
  SAVED_MEALS: '@meal_decision_app:saved_meals',
  PAST_CRAVINGS: '@meal_decision_app:past_cravings',
  DIETARY_RESTRICTIONS: '@meal_decision_app:dietary_restrictions',
};

// Number of swipe cards to show to user (can be adjusted between 8-12)
export const CARD_COUNT = 8;

