/**
 * DietaryRestrictionsModal - Modal for selecting dietary restrictions on first launch
 * Allows users to quickly set up their dietary preferences
 */
import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useAppContext } from '../context/AppContext';

interface DietaryRestrictionsModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: () => void;
}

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

export function DietaryRestrictionsModal({ visible, onClose, onSave }: DietaryRestrictionsModalProps) {
  const { dietaryRestrictions, saveDietaryRestrictions } = useAppContext();
  const [selectedRestrictions, setSelectedRestrictions] = useState<string[]>([]);
  const [customRestriction, setCustomRestriction] = useState('');

  // Initialize selected restrictions when modal opens
  useEffect(() => {
    if (visible) {
      setSelectedRestrictions(dietaryRestrictions.restrictions || []);
      setCustomRestriction('');
    }
  }, [visible, dietaryRestrictions.restrictions]);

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

  // Save "no restrictions" preference
  const handleNoRestrictions = async () => {
    await saveDietaryRestrictions({
      restrictions: [],
      hasBeenAsked: true,
      hasNoRestrictions: true,
    });
    onSave();
    onClose();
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
    onSave();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.title}>Do you have any dietary restrictions?</Text>
            <Text style={styles.subtitle}>This helps us find better recommendations for you</Text>

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
              <View style={styles.predefinedContainer}>
                <Text style={styles.sectionTitle}>Common restrictions:</Text>
                <View style={styles.chipsContainer}>
                  {PREDEFINED_RESTRICTIONS.map((restriction) => {
                    const isSelected = selectedRestrictions.includes(restriction);
                    return (
                      <TouchableOpacity
                        key={restriction}
                        style={[
                          styles.chip,
                          isSelected && styles.chipSelected,
                        ]}
                        onPress={() => toggleRestriction(restriction)}
                      >
                        <Text
                          style={[
                            styles.chipText,
                            isSelected && styles.chipTextSelected,
                          ]}
                        >
                          {restriction}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View style={styles.customContainer}>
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
                <View style={styles.selectedContainer}>
                  <Text style={styles.sectionTitle}>Selected restrictions:</Text>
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
            </ScrollView>

            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={styles.noRestrictionsButton}
                onPress={handleNoRestrictions}
              >
                <Text style={styles.noRestrictionsButtonText}>I don't have any restrictions</Text>
              </TouchableOpacity>
              {selectedRestrictions.length > 0 && (
                <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                  <Text style={styles.saveButtonText}>Save Restrictions</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modal: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 24,
    width: '90%',
    maxWidth: 400,
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
  },
  scrollView: {
    maxHeight: 300,
    marginBottom: 16,
  },
  predefinedContainer: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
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
  customContainer: {
    marginBottom: 20,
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
  selectedContainer: {
    marginBottom: 20,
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
  buttonContainer: {
    gap: 12,
  },
  noRestrictionsButton: {
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#4A90E2',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  noRestrictionsButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },
  saveButton: {
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#FF6B6B',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },
});

