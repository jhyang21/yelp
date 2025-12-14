export interface UserPreference {
  craving: string;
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

export interface SwipeCard {
  id: string;
  leftOption: string;
  rightOption: string;
  category: 'temperature' | 'spice' | 'weight' | 'texture' | 'budget' | 'mood' | 'fun';
  leftScore?: Partial<UserPreference>;
  rightScore?: Partial<UserPreference>;
  isCravingCheckpoint?: boolean;
}

export interface YelpPrompt {
  location: {
    latitude: number;
    longitude: number;
  };
  preferences: string;
  craving: string;
  constraints?: string;
  conversationHistory?: Array<{
    role: 'user' | 'assistant';
    content: string;
  }>;
}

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
}

export interface DietaryRestrictionsData {
  restrictions: string[];
  hasBeenAsked: boolean;
  hasNoRestrictions: boolean;
}



