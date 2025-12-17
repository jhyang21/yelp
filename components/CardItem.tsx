/**
 * CardItem - Individual choice card for swipe deck
 * Displays an option with visual styling based on position (top/bottom) and supports animations
 */
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Animated from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';

interface CardItemProps {
  option: string;
  side: 'top' | 'bottom';
  onPress?: () => void;
  animatedStyle?: any;
  showCheckmark?: boolean;
}

export function CardItem({ option, side, onPress, animatedStyle, showCheckmark }: CardItemProps) {
  // Use Animated.View if animatedStyle provided, otherwise regular View
  const CardComponent = animatedStyle ? Animated.View : View;
  
  return (
    <TouchableOpacity 
      onPress={onPress}
      activeOpacity={0.8}
      style={styles.touchable}
    >
      <CardComponent 
        style={[
          styles.card, 
          side === 'top' ? styles.topCard : styles.bottomCard,
          animatedStyle
        ]}
      >
        <Text style={styles.optionText}>{option}</Text>
        {/* Show checkmark when card is selected */}
        {showCheckmark && (
          <View style={styles.checkmarkContainer}>
            <Ionicons name="checkmark-circle" size={40} color="#4CAF50" />
          </View>
        )}
      </CardComponent>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  touchable: {
    width: '100%',
  },
  card: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
    marginVertical: 8,
    paddingHorizontal: 24,
    paddingVertical: 32,
    minHeight: 180,
    position: 'relative',
  },
  topCard: {
    backgroundColor: '#FFE5E5',
    borderWidth: 2,
    borderColor: '#FF6B6B',
  },
  bottomCard: {
    backgroundColor: '#E5F3FF',
    borderWidth: 2,
    borderColor: '#4A90E2',
  },
  optionText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    lineHeight: 32,
    width: '100%',
    paddingHorizontal: 8,
  },
  checkmarkContainer: {
    position: 'absolute',
    top: 15,
    right: 15,
  },
});
