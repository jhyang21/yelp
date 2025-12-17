/**
 * YelpService - Service for fetching restaurant recommendations from Yelp API
 * Handles API requests, response mapping, and error extraction
 */
import { AxiosError } from 'axios';
import { apiClient } from './apiClient';
import { RecommendationResult } from '../types';

type LatLng = { latitude: number; longitude: number };

interface YelpDishRequest {
  location: LatLng;
  dishName: string;
  dietaryRestrictions?: string[];
  hasNoRestrictions?: boolean;
  chatId?: string | null;
}

/**
 * Maps backend response to RecommendationResult format
 * Handles both raw Yelp AI payload and wrapped recommendation formats
 */
const mapRecommendation = (payload: any, dishName: string): RecommendationResult => {
  // Extract recommendation from response (may be nested or direct)
  const rec = payload?.recommendation ?? payload;
  if (!rec) {
    throw new Error('Recommendation missing from response');
  }

  // Try to extract from raw Yelp AI payload structure
  const business =
    rec.entities?.find((e: any) => Array.isArray(e.businesses) && e.businesses.length)?.businesses?.[0];

  if (business) {
    // Extract coordinates from various possible formats
    const coordinates =
      business.coordinates ||
      (business.latitude && business.longitude
        ? { latitude: business.latitude, longitude: business.longitude }
        : undefined);

    // Extract description from various possible fields
    const rawDescription =
      rec.response?.text ||
      business.contextual_info?.summary ||
      business.summaries?.medium ||
      business.summaries?.short ||
      business.summaries?.long ||
      '';

    return {
      dishName: dishName,
      restaurantName: business.name || 'Unknown place',
      description: rawDescription,
      // Extract address from various possible formats
      address:
        business.formatted_address ||
        business.address1 ||
        business.location?.display_address?.join(', ') ||
        '',
      coordinates,
      distance: business.distance,
      rating: business.rating,
      imageUrl: business.photos?.[0]?.original_url || business.image_url,
      chatId: rec.chat_id ?? rec.chatId ?? null,
    };
  }

  // Fallback to wrapped/simple response format
  const coordinates = rec.coordinates || rec.location || undefined;
  const rawDescription = rec.description || rec.summary || '';
  return {
    dishName: dishName || 'Unknown dish',
    restaurantName: rec.restaurantName || rec.restaurant_name || rec.place || rec.vendor || 'Unknown place',
    description: rawDescription,
    address: rec.address || rec.formattedAddress || rec.locationText || '',
    coordinates: coordinates
      ? { latitude: coordinates.latitude, longitude: coordinates.longitude }
      : undefined,
    distance: rec.distance,
    rating: rec.rating,
    imageUrl: rec.imageUrl || rec.image_url,
    chatId: rec.chatId ?? rec.chat_id ?? null,
  };
};

/**
 * Extracts user-friendly error message from Axios error
 * Provides specific message for 400 errors, generic message otherwise
 */
const extractErrorMessage = (error: AxiosError) => {
  const message =
    (error.response?.data as any)?.message ||
    (error.response?.data as any)?.error ||
    error.message;
  const status = error.response?.status;
  if (status === 400) {
    return `Request invalid: ${message}`;
  }
  return message;
};

export class YelpService {
  /**
   * Fetch restaurant recommendation based on dish name and location
   * Includes dietary restrictions in the request
   */
  static async fetchRecommendationByDish(
    data: { location: LatLng; dishName: string; chatId?: string | null },
    dietaryRestrictions: string[],
    hasNoRestrictions: boolean
  ): Promise<RecommendationResult> {
    try {
      const response = await apiClient.post('/yelp/recommendation/by-dish', {
        ...data,
        dietaryRestrictions,
        hasNoRestrictions,
      } satisfies YelpDishRequest);
      return mapRecommendation(response.data, data.dishName);
    } catch (err) {
      throw new Error(extractErrorMessage(err as AxiosError));
    }
  }

  /**
   * Refine recommendation based on user feedback (e.g., "less spicy", "closer")
   * Uses chatId to maintain conversation context
   */
  static async refineRecommendation(
    dishName: string,
    userMessage: string,
    location: LatLng,
    chatId: string | null
  ): Promise<RecommendationResult> {
    try {
      const response = await apiClient.post('/yelp/recommendation/refine', {
        userMessage,
        location,
        chatId,
      });
      return mapRecommendation(response.data, dishName);
    } catch (err) {
      throw new Error(extractErrorMessage(err as AxiosError));
    }
  }
}