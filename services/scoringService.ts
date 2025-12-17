/**
 * ScoringService - Manages user preference scoring and aggregation
 * Handles preference updates and generates summary strings for recommendations
 */
import { UserPreference } from '../types';

export class ScoringService {
  /**
   * Create an empty preference object with all scores initialized to 0
   */
  static createEmptyPreference(): UserPreference {
    return {
      warmScore: 0,
      coldScore: 0,
      spicyScore: 0,
      mildScore: 0,
      heavyScore: 0,
      lightScore: 0,
      budgetScore: 0,
      textureScore: 0,
      moodTags: [],
    };
  }

  /**
   * Apply score update to current preference state
   * Adds numeric scores and merges mood tags without duplicates
   */
  static applyScore(
    current: UserPreference,
    scoreUpdate: Partial<UserPreference>
  ): UserPreference {
    const updated = { ...current };

    // Accumulate numeric scores (additive)
    if (scoreUpdate.warmScore !== undefined) updated.warmScore += scoreUpdate.warmScore;
    if (scoreUpdate.coldScore !== undefined) updated.coldScore += scoreUpdate.coldScore;
    if (scoreUpdate.spicyScore !== undefined) updated.spicyScore += scoreUpdate.spicyScore;
    if (scoreUpdate.mildScore !== undefined) updated.mildScore += scoreUpdate.mildScore;
    if (scoreUpdate.heavyScore !== undefined) updated.heavyScore += scoreUpdate.heavyScore;
    if (scoreUpdate.lightScore !== undefined) updated.lightScore += scoreUpdate.lightScore;
    if (scoreUpdate.budgetScore !== undefined) updated.budgetScore += scoreUpdate.budgetScore;
    if (scoreUpdate.textureScore !== undefined) updated.textureScore += scoreUpdate.textureScore;

    // Merge mood tags and remove duplicates
    if (scoreUpdate.moodTags) {
      updated.moodTags = [...new Set([...updated.moodTags, ...scoreUpdate.moodTags])];
    }

    return updated;
  }

  /**
   * Generate human-readable preference summary from scores
   * Compares opposing scores and includes mood tags
   */
  static generatePreferenceSummary(preference: UserPreference): string {
    const traits: string[] = [];

    // Compare opposing scores to determine dominant preference
    if (preference.warmScore > preference.coldScore) traits.push('warm');
    if (preference.coldScore > preference.warmScore) traits.push('cold');
    if (preference.spicyScore > preference.mildScore) traits.push('spicy');
    if (preference.mildScore > preference.spicyScore) traits.push('mild');
    if (preference.heavyScore > preference.lightScore) traits.push('hearty');
    if (preference.lightScore > preference.heavyScore) traits.push('light');
    // Budget and texture use threshold-based logic
    if (preference.budgetScore < 0) traits.push('affordable');
    if (preference.textureScore > 0) traits.push('crunchy');
    if (preference.textureScore < 0) traits.push('soft');

    // Append mood tags to summary
    traits.push(...preference.moodTags);

    return traits.join(', ');
  }
}


