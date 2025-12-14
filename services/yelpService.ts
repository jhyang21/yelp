import axios from 'axios';
import { YelpPrompt, RecommendationResult } from '../types';
import { YELP_API_BASE_URL, YELP_AI_CHAT_ENDPOINT, YELP_API_KEY } from '../constants/config';

export class YelpService {
  private static buildPrompt(promptData: YelpPrompt, dietaryRestrictions?: string[] | null, hasNoRestrictions?: boolean): string {
    let prompt = `I'm looking for a restaurant recommendation. `;
    
    prompt += `I'm located at ${promptData.location.latitude}, ${promptData.location.longitude}. `;
    
    if (promptData.preferences) {
      prompt += `My food preferences: ${promptData.preferences}. `;
    }
    
    if (promptData.craving) {
      prompt += `I'm specifically craving: ${promptData.craving}. `;
    }
    
    // Add dietary restrictions to constraints
    let constraints = promptData.constraints || '';
    
    if (hasNoRestrictions) {
      constraints += (constraints ? ' ' : '') + 'No dietary restrictions. ';
    } else if (dietaryRestrictions && dietaryRestrictions.length > 0) {
      const restrictionsText = dietaryRestrictions.join(', ');
      constraints += (constraints ? ' ' : '') + `Dietary restrictions: ${restrictionsText}. `;
    }
    
    if (constraints) {
      prompt += `Constraints: ${constraints}. `;
    }

    prompt += `Please recommend ONE specific dish at ONE specific restaurant. `;
    prompt += `Include: the dish name, restaurant name, a brief description of why it matches my preferences, `;
    prompt += `the restaurant address, distance from my location, and rating if available. `;
    prompt += `Format your response clearly with these details.`;

    // Add conversation history if present
    if (promptData.conversationHistory && promptData.conversationHistory.length > 0) {
      prompt += `\n\nPrevious conversation:\n`;
      promptData.conversationHistory.forEach((msg) => {
        prompt += `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}\n`;
      });
    }

    return prompt;
  }

  static async fetchRecommendation(
    promptData: YelpPrompt,
    dietaryRestrictions?: string[] | null,
    hasNoRestrictions?: boolean
  ): Promise<RecommendationResult> {
    try {
      const prompt = this.buildPrompt(promptData, dietaryRestrictions, hasNoRestrictions);

      const response = await axios.post(
        `${YELP_API_BASE_URL}${YELP_AI_CHAT_ENDPOINT}`,
        {
          messages: [
            {
              role: 'user',
              content: prompt,
            },
          ],
        },
        {
          headers: {
            'Authorization': `Bearer ${YELP_API_KEY}`,
            'Content-Type': 'application/json',
          },
        }
      );

      // Parse the AI response to extract structured data
      return this.parseRecommendationResponse(response.data);
    } catch (error: any) {
      console.error('Error fetching Yelp recommendation:', error);
      
      // Return mock data for development if API key is not set
      if (YELP_API_KEY === 'YOUR_YELP_API_KEY_HERE' || error.response?.status === 401) {
        return {
          dishName: 'Spicy Ramen Bowl',
          restaurantName: 'Example Ramen House',
          description: 'A warm, hearty, and spicy option that matches your preferences perfectly.',
          address: '123 Main St, Your City, ST 12345',
          distance: '0.5 miles',
          rating: 4.5,
        };
      }
      
      throw error;
    }
  }

  static async refineRecommendation(
    conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }>,
    userMessage: string,
    location: { latitude: number; longitude: number },
    initialPreferences: string,
    craving: string,
    dietaryRestrictions?: string[] | null,
    hasNoRestrictions?: boolean
  ): Promise<RecommendationResult> {
    const promptData: YelpPrompt = {
      location,
      preferences: initialPreferences,
      craving,
      conversationHistory: [
        ...conversationHistory,
        { role: 'user', content: userMessage },
      ],
    };

    // Add context that this is a refinement request
    promptData.constraints = `User wants: ${userMessage}`;

    return this.fetchRecommendation(promptData, dietaryRestrictions, hasNoRestrictions);
  }

  private static parseRecommendationResponse(data: any): RecommendationResult {
    // The Yelp AI API returns a response that we need to parse
    // This is a simplified parser - you may need to adjust based on actual API response format
    const content = data?.choices?.[0]?.message?.content || data?.message?.content || JSON.stringify(data);

    // Try to extract structured information from the response
    // This is a basic implementation - you may want to improve parsing logic
    const dishMatch = content.match(/(?:dish|item|recommendation)[:]\s*([^\n]+)/i);
    const restaurantMatch = content.match(/(?:restaurant|place|establishment)[:]\s*([^\n]+)/i);
    const addressMatch = content.match(/(?:address|location)[:]\s*([^\n]+)/i);
    const distanceMatch = content.match(/(?:distance)[:]\s*([^\n]+)/i);
    const ratingMatch = content.match(/(?:rating)[:]\s*([0-9.]+)/i);

    return {
      dishName: dishMatch?.[1]?.trim() || 'Recommended Dish',
      restaurantName: restaurantMatch?.[1]?.trim() || 'Recommended Restaurant',
      description: content.split('\n').slice(0, 3).join(' ').substring(0, 200),
      address: addressMatch?.[1]?.trim() || 'Address not provided',
      distance: distanceMatch?.[1]?.trim(),
      rating: ratingMatch ? parseFloat(ratingMatch[1]) : undefined,
    };
  }
}



