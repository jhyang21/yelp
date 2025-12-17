/**
 * Swipe card definitions with preference scoring
 * Each card has two options (left/right) with associated score updates
 */
import { SwipeCard } from '../types';

export const SWIPE_CARDS: SwipeCard[] = [
  // Early broad preference questions
  {
    id: '1',
    leftOption: 'Casual',
    rightOption: 'Special',
    category: 'mood',
    leftScore: { moodTags: ['casual'] },
    rightScore: { moodTags: ['special'] },
  },
  {
    id: '2',
    leftOption: 'Light',
    rightOption: 'Hearty',
    category: 'weight',
    leftScore: { lightScore: 1 },
    rightScore: { heavyScore: 1 },
  },
  {
    id: '3',
    leftOption: 'Warm',
    rightOption: 'Cold',
    category: 'temperature',
    leftScore: { warmScore: 1 },
    rightScore: { coldScore: 1 },
  },
  {
    id: '4',
    leftOption: 'Fast',
    rightOption: "Don't Mind Waiting",
    category: 'mood',
    leftScore: { moodTags: ['fast'] },
    rightScore: { moodTags: ['patient'] },
  },
  // Mid-level preference questions
  {
    id: '5',
    leftOption: 'Mild',
    rightOption: 'Spicy',
    category: 'spice',
    leftScore: { mildScore: 1 },
    rightScore: { spicyScore: 1 },
  },
  {
    id: '6',
    leftOption: 'Soft',
    rightOption: 'Crunchy',
    category: 'texture',
    leftScore: { textureScore: -1 },
    rightScore: { textureScore: 1 },
  },
  {
    id: '7',
    leftOption: 'Affordable',
    rightOption: 'Open to Treat',
    category: 'budget',
    leftScore: { budgetScore: -1 },
    rightScore: { budgetScore: 1 },
  },
  {
    id: '8',
    leftOption: 'Healthy',
    rightOption: 'Comfort',
    category: 'mood',
    leftScore: { moodTags: ['healthy'] },
    rightScore: { moodTags: ['comfort'] },
  },
  // Personality and fun preference cards
  {
    id: '9',
    leftOption: 'Classic',
    rightOption: 'Experimental',
    category: 'fun',
    leftScore: { moodTags: ['classic'] },
    rightScore: { moodTags: ['experimental'] },
  },
  {
    id: '11',
    leftOption: 'Comfort Zone',
    rightOption: 'Adventure',
    category: 'fun',
    leftScore: { moodTags: ['comfort'] },
    rightScore: { moodTags: ['adventure'] },
  },
  {
    id: '12',
    leftOption: '🍕',
    rightOption: '🍜',
    category: 'fun',
  },
];







