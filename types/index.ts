/**
 * Type definitions for the application
 */

// User preference scores for recommendation matching
export interface UserPreference {
  warmScore: number;
  coldScore: number;
  spicyScore: number;
  mildScore: number;
  heavyScore: number;
  lightScore: number;
  budgetScore: number;
  textureScore: number;
  moodTags: string[];
}

// Saved meal recommendation with location and metadata
export interface SavedMeal {
  dishName: string;
  restaurantName: string;
  restaurantId?: string;
  address: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  savedAt: number;
  description?: string;
  rating?: number;
}

// Card for swipe deck with two options and their associated scores
export interface SwipeCard {
  id: string;
  leftOption: string;
  rightOption: string;
  category: 'temperature' | 'spice' | 'weight' | 'texture' | 'budget' | 'mood' | 'fun';
  leftScore?: Partial<UserPreference>;
  rightScore?: Partial<UserPreference>;
}

// Request payload for Yelp API recommendation
export interface YelpPrompt {
  location: {
    latitude: number;
    longitude: number;
  };
  preferences: string;
  constraints?: string;
  conversationHistory?: Array<{
    role: 'user' | 'assistant';
    content: string;
  }>;
}

// Restaurant recommendation result from Yelp API
export interface RecommendationResult {
  dishName: string;
  restaurantName: string;
  description: string;
  address: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  distance?: string;
  rating?: number;
  imageUrl?: string;
  chatId?: string | null;
}

// User's dietary restrictions and preferences
export interface DietaryRestrictionsData {
  restrictions: string[];
  hasBeenAsked: boolean;
  hasNoRestrictions: boolean;
}

