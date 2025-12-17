/**
 * CravingModal - Modal for entering food cravings
 * Displays past cravings and common options for quick selection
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

interface CravingModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (craving: string) => void;
  initialValue?: string;
}

export function CravingModal({ visible, onClose, onSave, initialValue = '' }: CravingModalProps) {
  const [craving, setCraving] = useState(initialValue);
  const context = useAppContext();
  const { pastCravings, addPastCraving } = context || { pastCravings: [], addPastCraving: async () => {} };

  // Reset input when modal opens
  useEffect(() => {
    if (visible) {
      setCraving(initialValue);
    }
  }, [visible, initialValue]);

  // Save craving to context and close modal
  const handleSave = () => {
    if (craving.trim()) {
      addPastCraving(craving.trim());
      onSave(craving.trim());
      setCraving('');
      onClose();
    }
  };

  // Fill input field when user taps a quick pick chip
  const handleChipPress = (chipCraving: string) => {
    setCraving(chipCraving);
  };

  // Common cravings shown as quick pick options
  const commonCravings = ['spicy ramen', 'cheap', 'no dairy', 'fried chicken', 'sushi', 'pizza', 'vegan', 'comfort food'];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.title}>What are you craving?</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., spicy ramen, cheap, no dairy..."
              value={craving}
              onChangeText={setCraving}
              multiline
              autoFocus
            />

            {(pastCravings.length > 0 || commonCravings.length > 0) && (
              <View style={styles.chipsContainer}>
                <Text style={styles.chipsTitle}>Quick picks:</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.chipsRow}>
                    {[...pastCravings.slice(0, 5), ...commonCravings].map((chip, index) => (
                      <TouchableOpacity
                        key={`${chip}-${index}`}
                        style={styles.chip}
                        onPress={() => handleChipPress(chip)}
                      >
                        <Text style={styles.chipText}>{chip}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </View>
            )}

            <View style={styles.buttonRow}>
              <TouchableOpacity style={styles.skipButton} onPress={onClose}>
                <Text style={styles.skipButtonText}>Skip</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    minHeight: 50,
    marginBottom: 16,
  },
  chipsContainer: {
    marginBottom: 20,
  },
  chipsTitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  chipsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  chipText: {
    fontSize: 14,
    color: '#333',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  skipButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  skipButtonText: {
    fontSize: 16,
    color: '#666',
  },
  saveButton: {
    flex: 1,
    paddingVertical: 14,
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


