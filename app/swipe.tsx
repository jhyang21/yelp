import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SwipeDeck } from '../components/SwipeDeck';
import { CravingModal } from '../components/CravingModal';
import { useScoring } from '../hooks/useScoring';
import { SWIPE_CARDS, CARD_COUNT } from '../constants/swipeCards';
import { SwipeCard } from '../types';

export default function SwipeScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { preference, applyScore, setCraving, getSummary, undoLast } = useScoring();
  const [showIntro, setShowIntro] = useState(true);
  const [showCravingModal, setShowCravingModal] = useState(false);
  const [currentCards, setCurrentCards] = useState<SwipeCard[]>([]);
  const [cardsShown, setCardsShown] = useState(0);

  useEffect(() => {
    if (params.craving && params.craving !== '') {
      setCraving(params.craving as string);
    }
    
    // Filter out craving checkpoint card if user already provided a craving
    const availableCards = (params.craving && params.craving !== '')
      ? SWIPE_CARDS.filter(card => !card.isCravingCheckpoint)
      : SWIPE_CARDS;
    
    // Select random cards up to CARD_COUNT
    const shuffled = [...availableCards].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, CARD_COUNT);
    setCurrentCards(selected);
  }, [params.craving, setCraving]);

  const handleIntroContinue = () => {
    setShowIntro(false);
  };

  const handleSwipeComplete = (card: SwipeCard, direction: 'left' | 'right') => {
    const scoreUpdate = direction === 'left' ? card.leftScore : card.rightScore;
    
    if (card.isCravingCheckpoint && direction === 'right') {
      setShowCravingModal(true);
    }
    
    if (scoreUpdate) {
      applyScore(scoreUpdate);
    }
    
    setCardsShown((prev) => prev + 1);
  };

  const handleUndo = () => {
    undoLast();
    setCardsShown((prev) => Math.max(0, prev - 1));
  };

  const handleDeckComplete = () => {
    const summary = getSummary();
    router.push({
      pathname: '/recommendation',
      params: {
        preferences: summary,
        craving: preference.craving || '',
      },
    });
  };

  const handleCravingSave = (craving: string) => {
    setCraving(craving);
    setShowCravingModal(false);
  };

  if (showIntro) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButtonContainer}>
            <Ionicons name="chevron-back" size={28} color="#4A90E2" />
          </TouchableOpacity>
        </View>
        <View style={styles.introContainer}>
          <Text style={styles.introTitle}>Ready to choose?</Text>
          <Text style={styles.introText}>
            You will choose between two options.{'\n'}
            Tap whatever feels right.
          </Text>
          <TouchableOpacity style={styles.continueButton} onPress={handleIntroContinue}>
            <Text style={styles.continueButtonText}>Continue</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (currentCards.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButtonContainer}>
            <Ionicons name="chevron-back" size={28} color="#4A90E2" />
          </TouchableOpacity>
        </View>
        <View style={styles.loadingContainer}>
          <Text>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButtonContainer}>
          <Ionicons name="chevron-back" size={28} color="#4A90E2" />
        </TouchableOpacity>
        <Text style={styles.progressText}>
          {cardsShown} / {currentCards.length}
        </Text>
      </View>
      <SwipeDeck
        cards={currentCards}
        onSwipeComplete={handleSwipeComplete}
        onDeckComplete={handleDeckComplete}
        onUndo={handleUndo}
      />
      
      <CravingModal
        visible={showCravingModal}
        onClose={() => setShowCravingModal(false)}
        onSave={handleCravingSave}
        initialValue={preference.craving}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  introContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  introTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 24,
    textAlign: 'center',
  },
  introText: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
    marginBottom: 48,
    lineHeight: 26,
  },
  continueButton: {
    backgroundColor: '#FF6B6B',
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 16,
  },
  continueButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingTop: 8,
  },
  backButtonContainer: {
    padding: 8,
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
  },
});



