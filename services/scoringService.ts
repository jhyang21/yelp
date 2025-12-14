import { UserPreference } from '../types';

export class ScoringService {
  static createEmptyPreference(): UserPreference {
    return {
      craving: '',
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

  static applyScore(
    current: UserPreference,
    scoreUpdate: Partial<UserPreference>
  ): UserPreference {
    const updated = { ...current };

    // Handle numeric scores
    if (scoreUpdate.warmScore !== undefined) updated.warmScore += scoreUpdate.warmScore;
    if (scoreUpdate.coldScore !== undefined) updated.coldScore += scoreUpdate.coldScore;
    if (scoreUpdate.spicyScore !== undefined) updated.spicyScore += scoreUpdate.spicyScore;
    if (scoreUpdate.mildScore !== undefined) updated.mildScore += scoreUpdate.mildScore;
    if (scoreUpdate.heavyScore !== undefined) updated.heavyScore += scoreUpdate.heavyScore;
    if (scoreUpdate.lightScore !== undefined) updated.lightScore += scoreUpdate.lightScore;
    if (scoreUpdate.budgetScore !== undefined) updated.budgetScore += scoreUpdate.budgetScore;
    if (scoreUpdate.textureScore !== undefined) updated.textureScore += scoreUpdate.textureScore;

    // Handle mood tags
    if (scoreUpdate.moodTags) {
      updated.moodTags = [...new Set([...updated.moodTags, ...scoreUpdate.moodTags])];
    }

    return updated;
  }

  static applyCravingBoost(preference: UserPreference, craving: string): UserPreference {
    const lowerCraving = craving.toLowerCase();
    const updated = { ...preference, moodTags: [...preference.moodTags] };

    // Boost scores based on craving keywords
    if (lowerCraving.includes('spicy') || lowerCraving.includes('hot')) {
      updated.spicyScore += 2;
    }
    if (lowerCraving.includes('warm') || lowerCraving.includes('hot')) {
      updated.warmScore += 2;
    }
    if (lowerCraving.includes('cold') || lowerCraving.includes('ice') || lowerCraving.includes('cool')) {
      updated.coldScore += 2;
    }
    if (lowerCraving.includes('heavy') || lowerCraving.includes('hearty') || lowerCraving.includes('filling')) {
      updated.heavyScore += 2;
    }
    if (lowerCraving.includes('light') || lowerCraving.includes('fresh')) {
      updated.lightScore += 2;
    }
    if (lowerCraving.includes('cheap') || lowerCraving.includes('affordable') || lowerCraving.includes('budget')) {
      updated.budgetScore -= 2;
    }
    if (lowerCraving.includes('crunchy') || lowerCraving.includes('crispy')) {
      updated.textureScore += 2;
    }
    if (lowerCraving.includes('soft') || lowerCraving.includes('smooth')) {
      updated.textureScore -= 2;
    }

    // Add craving as a mood tag
    updated.moodTags.push(craving);

    return updated;
  }

  static generatePreferenceSummary(preference: UserPreference): string {
    const traits: string[] = [];

    if (preference.warmScore > preference.coldScore) traits.push('warm');
    if (preference.coldScore > preference.warmScore) traits.push('cold');
    if (preference.spicyScore > preference.mildScore) traits.push('spicy');
    if (preference.mildScore > preference.spicyScore) traits.push('mild');
    if (preference.heavyScore > preference.lightScore) traits.push('hearty');
    if (preference.lightScore > preference.heavyScore) traits.push('light');
    if (preference.budgetScore < 0) traits.push('affordable');
    if (preference.textureScore > 0) traits.push('crunchy');
    if (preference.textureScore < 0) traits.push('soft');

    // Add mood tags
    traits.push(...preference.moodTags);

    return traits.join(', ');
  }
}


