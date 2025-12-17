/**
 * Dietary restrictions screen - Manage user's dietary preferences and restrictions
 * Supports predefined restrictions and custom restrictions input
 */
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppContext } from '../context/AppContext';

// Common dietary restrictions available for quick selection
const PREDEFINED_RESTRICTIONS = [
  'Vegetarian',
  'Vegan',
  'Gluten-free',
  'Dairy-free',
  'Nut allergies',
  'Halal',
  'Kosher',
  'Shellfish-free',
  'Soy-free',
  'Egg-free',
];

export default function DietaryRestrictionsScreen() {
  const router = useRouter();
  const { dietaryRestrictions, saveDietaryRestrictions } = useAppContext();
  const [selectedRestrictions, setSelectedRestrictions] = useState<string[]>([]);
  const [customRestriction, setCustomRestriction] = useState('');

  // Initialize selected restrictions from context
  useEffect(() => {
    setSelectedRestrictions(dietaryRestrictions.restrictions || []);
  }, [dietaryRestrictions]);

  // Toggle restriction selection (add if not present, remove if present)
  const toggleRestriction = (restriction: string) => {
    setSelectedRestrictions((prev) => {
      if (prev.includes(restriction)) {
        return prev.filter((r) => r !== restriction);
      } else {
        return [...prev, restriction];
      }
    });
  };

  // Add custom restriction from input field
  const handleAddCustom = () => {
    const trimmed = customRestriction.trim();
    if (trimmed && !selectedRestrictions.includes(trimmed)) {
      setSelectedRestrictions((prev) => [...prev, trimmed]);
      setCustomRestriction('');
    }
  };

  // Remove a restriction from selected list
  const handleRemoveRestriction = (restriction: string) => {
    setSelectedRestrictions((prev) => prev.filter((r) => r !== restriction));
  };

  // Save "no restrictions" preference and navigate back
  const handleNoRestrictions = async () => {
    await saveDietaryRestrictions({
      restrictions: [],
      hasBeenAsked: true,
      hasNoRestrictions: true,
    });
    router.back();
  };

  // Save selected restrictions after cleaning and deduplication
  const handleSave = async () => {
    // Remove duplicates, trim whitespace, and filter empty strings
    const uniqueRestrictions = Array.from(
      new Set(selectedRestrictions.map((r) => r.trim()).filter((r) => r.length > 0))
    );

    await saveDietaryRestrictions({
      restrictions: uniqueRestrictions,
      hasBeenAsked: true,
      hasNoRestrictions: false,
    });
    router.back();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButtonContainer}>
          <Ionicons name="chevron-back" size={28} color="#4A90E2" />
        </TouchableOpacity>
        <Text style={styles.title}>Dietary Restrictions</Text>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
        <Text style={styles.description}>
          Manage your dietary restrictions to get better recommendations
        </Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Common restrictions:</Text>
          <View style={styles.chipsContainer}>
            {PREDEFINED_RESTRICTIONS.map((restriction) => {
              const isSelected = selectedRestrictions.includes(restriction);
              return (
                <TouchableOpacity
                  key={restriction}
                  style={[styles.chip, isSelected && styles.chipSelected]}
                  onPress={() => toggleRestriction(restriction)}
                >
                  <Text
                    style={[styles.chipText, isSelected && styles.chipTextSelected]}
                  >
                    {restriction}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Add custom restriction:</Text>
          <View style={styles.customInputRow}>
            <TextInput
              style={styles.customInput}
              placeholder="e.g., Low sodium, No pork..."
              value={customRestriction}
              onChangeText={setCustomRestriction}
              onSubmitEditing={handleAddCustom}
            />
            <TouchableOpacity
              style={styles.addButton}
              onPress={handleAddCustom}
              disabled={!customRestriction.trim()}
            >
              <Text style={styles.addButtonText}>Add</Text>
            </TouchableOpacity>
          </View>
        </View>

        {selectedRestrictions.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Your restrictions:</Text>
            <View style={styles.selectedChipsContainer}>
              {selectedRestrictions.map((restriction) => (
                <View key={restriction} style={styles.selectedChip}>
                  <Text style={styles.selectedChipText}>{restriction}</Text>
                  <TouchableOpacity
                    onPress={() => handleRemoveRestriction(restriction)}
                    style={styles.removeButton}
                  >
                    <Text style={styles.removeButtonText}>×</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </View>
        )}

        {dietaryRestrictions.hasNoRestrictions && (
          <View style={styles.infoBox}>
            <Text style={styles.infoText}>
              You've indicated you don't have any dietary restrictions. You can add restrictions below if needed.
            </Text>
          </View>
        )}
      </ScrollView>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.noRestrictionsButton}
          onPress={handleNoRestrictions}
        >
          <Text style={styles.noRestrictionsButtonText}>I don't have any restrictions</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>Save Changes</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backButtonContainer: {
    padding: 8,
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
  },
  description: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
    lineHeight: 22,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  chipSelected: {
    backgroundColor: '#4A90E2',
    borderColor: '#4A90E2',
  },
  chipText: {
    fontSize: 14,
    color: '#333',
  },
  chipTextSelected: {
    color: 'white',
    fontWeight: '600',
  },
  customInputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  customInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
  },
  addButton: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    justifyContent: 'center',
  },
  addButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  selectedChipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  selectedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
  },
  selectedChipText: {
    fontSize: 14,
    color: 'white',
    marginRight: 6,
  },
  removeButton: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
    lineHeight: 16,
  },
  infoBox: {
    backgroundColor: '#f0f8ff',
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#4A90E2',
    marginBottom: 20,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  buttonContainer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    gap: 12,
  },
  noRestrictionsButton: {
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  noRestrictionsButtonText: {
    fontSize: 16,
    color: '#666',
  },
  saveButton: {
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#FF6B6B',
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },
});





