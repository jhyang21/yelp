/**
 * SwipeDeck - Animated card deck for preference selection
 * Manages card animations, haptic feedback, and user interactions
 * Maps visual direction (top/bottom) to data direction (left/right)
 */
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withSequence,
  withDelay,
  runOnJS,
  interpolate,
  Easing,
} from 'react-native-reanimated';
import { SwipeCard } from '../types';
import { CardItem } from './CardItem';
import { Ionicons } from '@expo/vector-icons';
import { TouchableOpacity } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Audio } from 'expo-av';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface SwipeDeckProps {
  cards: SwipeCard[];
  onSwipeComplete: (card: SwipeCard, direction: 'left' | 'right') => void;
  onDeckComplete: () => void;
  onUndo: () => void;
}

export function SwipeDeck({ cards, onSwipeComplete, onDeckComplete, onUndo }: SwipeDeckProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedSide, setSelectedSide] = useState<'top' | 'bottom' | null>(null);
  const [showCheckmark, setShowCheckmark] = useState({ top: false, bottom: false });
  
  const containerOpacity = useSharedValue(1);
  const containerTranslateY = useSharedValue(0);
  const topScale = useSharedValue(1);
  const bottomScale = useSharedValue(1);
  const topOpacity = useSharedValue(1);
  const bottomOpacity = useSharedValue(1);
  const topTranslateY = useSharedValue(0);
  const bottomTranslateY = useSharedValue(0);
  const topRotate = useSharedValue(0);
  const bottomRotate = useSharedValue(0);
  const topGlow = useSharedValue(0);
  const bottomGlow = useSharedValue(0);
  
  const soundRef = useRef<Audio.Sound | null>(null);

  // Initialize sound effects (currently using haptics as primary feedback)
  useEffect(() => {
    const loadSound = async () => {
      try {
        // Sound can be added later with actual audio files
        // Currently using haptics as the primary feedback mechanism
      } catch (error) {
        console.log('Sound loading error:', error);
      }
    };
    loadSound();
    
    return () => {
      if (soundRef.current) {
        soundRef.current.unloadAsync();
      }
    };
  }, []);

  // Provide haptic feedback for selected card
  const playSelectionSound = async () => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (error) {
      console.log('Haptic error:', error);
    }
  };

  // Provide haptic feedback for rejected card
  const playRejectionSound = async () => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (error) {
      console.log('Haptic error:', error);
    }
  };

  // Handle user choice with animations and haptic feedback
  const handleChoice = useCallback(
    async (visualDirection: 'top' | 'bottom') => {
      const currentCard = cards[currentIndex];
      if (!currentCard) return;

      // Map visual direction (top/bottom) to data direction (left/right)
      // Top card = left option, bottom card = right option
      const dataDirection: 'left' | 'right' = visualDirection === 'top' ? 'left' : 'right';

      // Update UI state for selected side
      setSelectedSide(visualDirection);
      setShowCheckmark({ top: visualDirection === 'top', bottom: visualDirection === 'bottom' });

      // Provide haptic feedback for both cards
      await playSelectionSound();
      if (visualDirection === 'top') {
        await playRejectionSound(); // bottom card rejected
      } else {
        await playRejectionSound(); // top card rejected
      }

      // Animate selected card: scale up, glow, and celebrate
      // Animate rejected card: scale down, fade, and rotate
      if (visualDirection === 'top') {
        topScale.value = withSpring(1.15, {
          damping: 12,
          stiffness: 200,
        });
        topGlow.value = withTiming(1, { duration: 200 });
        bottomScale.value = withSpring(0.85, {
          damping: 15,
          stiffness: 150,
        });
        bottomOpacity.value = withTiming(0.3, { duration: 250 });
        bottomRotate.value = withSpring(5, { damping: 10 });
      } else {
        bottomScale.value = withSpring(1.15, {
          damping: 12,
          stiffness: 200,
        });
        bottomGlow.value = withTiming(1, { duration: 200 });
        topScale.value = withSpring(0.85, {
          damping: 15,
          stiffness: 150,
        });
        topOpacity.value = withTiming(0.3, { duration: 250 });
        topRotate.value = withSpring(-5, { damping: 10 });
      }

      // Wait 500ms for choice to register, then animate cards off screen
      setTimeout(() => {
        // Selected card flies off screen with rotation
        if (visualDirection === 'top') {
          topTranslateY.value = withSpring(-SCREEN_HEIGHT * 0.6, {
            damping: 10,
            stiffness: 100,
          });
          topRotate.value = withSpring(-15, { damping: 8 });
          topOpacity.value = withTiming(0, { duration: 300 });
        } else {
          bottomTranslateY.value = withSpring(SCREEN_HEIGHT * 0.6, {
            damping: 10,
            stiffness: 100,
          });
          bottomRotate.value = withSpring(15, { damping: 8 });
          bottomOpacity.value = withTiming(0, { duration: 300 });
        }

        // Rejected card fades away
        if (visualDirection === 'top') {
          bottomTranslateY.value = withSpring(SCREEN_HEIGHT * 0.3, {
            damping: 12,
            stiffness: 80,
          });
        } else {
          topTranslateY.value = withSpring(-SCREEN_HEIGHT * 0.3, {
            damping: 12,
            stiffness: 80,
          });
        }

        // Fade out container and trigger callbacks when animation completes
        containerOpacity.value = withTiming(0, { duration: 300 }, (finished) => {
          if (finished) {
            runOnJS(onSwipeComplete)(currentCard, dataDirection);
            runOnJS(advanceCard)();
          }
        });
      }, 500);
    },
    [currentIndex, cards, onSwipeComplete]
  );

  // Advance to next card or complete deck if all cards shown
  const advanceCard = useCallback(() => {
    setCurrentIndex((prev) => {
      const next = prev + 1;
      if (next >= cards.length) {
        onDeckComplete();
      }
      return next;
    });
    setSelectedSide(null);
    setShowCheckmark({ top: false, bottom: false });
  }, [cards.length, onDeckComplete]);

  // Undo last choice and go back to previous card
  const handleUndo = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      setSelectedSide(null);
      setShowCheckmark({ top: false, bottom: false });
      onUndo();
    }
  }, [currentIndex, onUndo]);

  // Reset all animations and fade in new cards when card index changes
  useEffect(() => {
    // Reset all animation values to initial state
    topScale.value = 1;
    bottomScale.value = 1;
    topOpacity.value = 1;
    bottomOpacity.value = 1;
    topTranslateY.value = 0;
    bottomTranslateY.value = 0;
    topRotate.value = 0;
    bottomRotate.value = 0;
    topGlow.value = 0;
    bottomGlow.value = 0;
    containerTranslateY.value = 0;
    
    // Animate new cards fading in from below with spring animation
    containerOpacity.value = 0;
    containerTranslateY.value = 50;
    containerOpacity.value = withTiming(1, { 
      duration: 400,
      easing: Easing.out(Easing.cubic),
    });
    containerTranslateY.value = withSpring(0, {
      damping: 15,
      stiffness: 120,
    });
  }, [currentIndex]);

  const topCardStyle = useAnimatedStyle(() => {
    const shadowOpacity = interpolate(
      topGlow.value,
      [0, 1],
      [0, 0.3]
    );
    const shadowRadius = interpolate(
      topGlow.value,
      [0, 1],
      [0, 20]
    );
    
    // Color temperature: warmer when selected (glow), cooler when rejected
    const borderColorOpacity = interpolate(
      topOpacity.value,
      [0.3, 1],
      [0.4, 1]
    );

    return {
      transform: [
        { scale: topScale.value },
        { translateY: topTranslateY.value },
        { rotate: `${topRotate.value}deg` },
      ],
      opacity: topOpacity.value,
      shadowColor: '#FF6B6B',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity,
      shadowRadius,
      elevation: topGlow.value * 10,
      borderColor: `rgba(255, 107, 107, ${borderColorOpacity})`,
    };
  });

  const bottomCardStyle = useAnimatedStyle(() => {
    const shadowOpacity = interpolate(
      bottomGlow.value,
      [0, 1],
      [0, 0.3]
    );
    const shadowRadius = interpolate(
      bottomGlow.value,
      [0, 1],
      [0, 20]
    );
    
    // Color temperature: warmer when selected (glow), cooler when rejected
    const borderColorOpacity = interpolate(
      bottomOpacity.value,
      [0.3, 1],
      [0.4, 1]
    );

    return {
      transform: [
        { scale: bottomScale.value },
        { translateY: bottomTranslateY.value },
        { rotate: `${bottomRotate.value}deg` },
      ],
      opacity: bottomOpacity.value,
      shadowColor: '#4A90E2',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity,
      shadowRadius,
      elevation: bottomGlow.value * 10,
      borderColor: `rgba(74, 144, 226, ${borderColorOpacity})`,
    };
  });

  const containerStyle = useAnimatedStyle(() => ({
    opacity: containerOpacity.value,
    transform: [{ translateY: containerTranslateY.value }],
  }));

  if (currentIndex >= cards.length) {
    return null;
  }

  const currentCard = cards[currentIndex];

  return (
    <View style={styles.container}>
      <View style={styles.deckContainer}>
        {currentCard && (
          <Animated.View style={[styles.cardColumn, containerStyle]}>
            <Animated.View style={styles.cardWrapper}>
              <CardItem 
                option={currentCard.leftOption} 
                side="top" 
                onPress={() => handleChoice('top')}
                animatedStyle={topCardStyle}
                showCheckmark={showCheckmark.top}
              />
            </Animated.View>
            <Animated.View style={styles.cardWrapper}>
              <CardItem 
                option={currentCard.rightOption} 
                side="bottom" 
                onPress={() => handleChoice('bottom')}
                animatedStyle={bottomCardStyle}
                showCheckmark={showCheckmark.bottom}
              />
            </Animated.View>
          </Animated.View>
        )}
      </View>

      <View style={styles.controls}>
        <TouchableOpacity 
          style={[styles.undoButton, currentIndex === 0 && styles.undoButtonDisabled]} 
          onPress={handleUndo}
          disabled={currentIndex === 0}
        >
          <Ionicons name="arrow-undo" size={30} color={currentIndex === 0 ? '#ccc' : '#666'} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    paddingBottom: 40,
  },
  deckContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardColumn: {
    flexDirection: 'column',
    width: '100%',
    paddingHorizontal: 16,
    gap: 12,
    justifyContent: 'center',
  },
  cardWrapper: {
    width: '100%',
    minHeight: 180,
  },
  controls: {
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
  },
  undoButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  undoButtonDisabled: {
    opacity: 0.5,
    elevation: 0,
  },
});
