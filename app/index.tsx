import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { CravingModal } from '../components/CravingModal';
import { DietaryRestrictionsModal } from '../components/DietaryRestrictionsModal';
import { useAppContext } from '../context/AppContext';

export default function HomeScreen() {
  const router = useRouter();
  const { dietaryRestrictions, loadDietaryRestrictions } = useAppContext();
  const [showCravingModal, setShowCravingModal] = useState(false);
  const [showDietaryRestrictionsModal, setShowDietaryRestrictionsModal] = useState(false);
  const [initialCraving, setInitialCraving] = useState('');

  useEffect(() => {
    loadDietaryRestrictions();
  }, []);

  useEffect(() => {
    // Show modal on first launch if not asked yet
    if (!dietaryRestrictions.hasBeenAsked) {
      setShowDietaryRestrictionsModal(true);
    }
  }, [dietaryRestrictions.hasBeenAsked]);

  const handleStartFresh = () => {
    router.push({
      pathname: '/swipe',
      params: { craving: '' },
    });
  };

  const handleHasCraving = () => {
    setShowCravingModal(true);
  };

  const handleCravingSave = (craving: string) => {
    setInitialCraving(craving);
    router.push({
      pathname: '/swipe',
      params: { craving },
    });
  };

  const handleViewSaved = () => {
    router.push('/saved');
  };

  const handleDietaryRestrictionsSave = () => {
    loadDietaryRestrictions();
  };

  const handleOpenDietaryRestrictions = () => {
    router.push('/dietary-restrictions');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>What should I eat?</Text>
        <Text style={styles.subtitle}>Let's find something perfect for you</Text>

        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.primaryButton} onPress={handleStartFresh}>
            <Text style={styles.primaryButtonText}>Start Fresh</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryButton} onPress={handleHasCraving}>
            <Text style={styles.secondaryButtonText}>I Have a Craving</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.linksContainer}>
          <TouchableOpacity style={styles.savedLink} onPress={handleViewSaved}>
            <Text style={styles.savedLinkText}>View Saved Meals</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.settingsLink}
            onPress={handleOpenDietaryRestrictions}
          >
            <Ionicons name="settings-outline" size={20} color="#4A90E2" />
            <Text style={styles.settingsLinkText}>Dietary Restrictions</Text>
          </TouchableOpacity>
        </View>
      </View>

      <CravingModal
        visible={showCravingModal}
        onClose={() => setShowCravingModal(false)}
        onSave={handleCravingSave}
        initialValue={initialCraving}
      />

      <DietaryRestrictionsModal
        visible={showDietaryRestrictionsModal}
        onClose={() => setShowDietaryRestrictionsModal(false)}
        onSave={handleDietaryRestrictionsSave}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: '#666',
    marginBottom: 48,
    textAlign: 'center',
  },
  buttonContainer: {
    width: '100%',
    gap: 16,
    marginBottom: 32,
  },
  primaryButton: {
    backgroundColor: '#FF6B6B',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  primaryButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  secondaryButton: {
    backgroundColor: '#4A90E2',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  secondaryButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  linksContainer: {
    alignItems: 'center',
    gap: 12,
  },
  savedLink: {
    paddingVertical: 12,
  },
  savedLinkText: {
    fontSize: 16,
    color: '#4A90E2',
    textDecorationLine: 'underline',
  },
  settingsLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
  },
  settingsLinkText: {
    fontSize: 16,
    color: '#4A90E2',
    textDecorationLine: 'underline',
  },
});



