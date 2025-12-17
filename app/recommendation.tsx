/**
 * Recommendation screen - Displays restaurant recommendation with interactive features
 * Handles location permissions, fetches recommendations, and provides chat interface for refinement
 */
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Linking,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Location from 'expo-location';
import { MapPreview } from '../components/MapPreview';
import { YelpService } from '../services/yelpService';
import { useAppContext } from '../context/AppContext';
import { RecommendationResult, SavedMeal } from '../types';

export default function RecommendationScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { addSavedMeal, dietaryRestrictions } = useAppContext();
  const [loading, setLoading] = useState(true);
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [recommendation, setRecommendation] = useState<RecommendationResult | null>(null);
  const [showChat, setShowChat] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  // Load location and fetch recommendation on mount
  useEffect(() => {
    loadLocationAndFetchRecommendation();
  }, []);

  // Request location permission and fetch recommendation based on dish name or preferences
  const loadLocationAndFetchRecommendation = async () => {
    try {
      setLoading(true);
      
      // Request location permission with fallback to default location
      let loc: { latitude: number; longitude: number };
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Location permission is required for recommendations');
        // Use default location (San Francisco) as fallback
        loc = { latitude: 37.7749, longitude: -122.4194 };
      } else {
        const position = await Location.getCurrentPositionAsync({});
        loc = { latitude: position.coords.latitude, longitude: position.coords.longitude };
      }
      
      setLocation(loc);

      // Get dish name from params (from question flow) or preferences (from swipe), with fallback
      const fallbackDish = (params.preferences as string) || 'Something tasty';
      const dishName = (params.dishName as string) || fallbackDish;

      // Fetch recommendation with dietary restrictions
      const result = await YelpService.fetchRecommendationByDish(
        {
          location: loc,
          dishName,
        },
        dietaryRestrictions.restrictions,
        dietaryRestrictions.hasNoRestrictions
      );

      setRecommendation(result);
      // Initialize chat with initial recommendation message
      setChatMessages([
        {
          role: 'assistant',
          content: `I recommend ${result.dishName} at ${result.restaurantName}.`,
        },
      ]);

    } catch (error) {
      console.error('Error loading recommendation:', error);
      Alert.alert('Error', 'Failed to load recommendation. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Open restaurant location in native maps app with fallback to web maps
  const handleOpenMaps = () => {
    if (!recommendation || !location) return;

    const { latitude, longitude } = recommendation.coordinates || location;
    const url = `geo:${latitude},${longitude}?q=${encodeURIComponent(
      recommendation.restaurantName + ' ' + recommendation.address
    )}`;
    
    // Try native maps first, fallback to Google Maps web if unavailable
    Linking.openURL(url).catch(() => {
      Linking.openURL(
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          recommendation.restaurantName + ' ' + recommendation.address
        )}`
      );
    });
  };

  // Show chat interface for refining recommendation
  const handleShowDifferent = () => {
    setShowChat(true);
  };

  // Send user message to refine recommendation and update chat
  const handleSendChatMessage = async () => {
    if (!chatInput.trim() || !recommendation || !location) return;

    const userMessage = chatInput.trim();
    setChatInput('');
    setChatLoading(true);

    // Add user message to chat history
    const newMessages = [...chatMessages, { role: 'user' as const, content: userMessage }];
    setChatMessages(newMessages);

    try {
      // Refine recommendation based on user feedback (e.g., "less spicy", "closer", "cheaper")
      const result = await YelpService.refineRecommendation(
        recommendation.dishName,
        userMessage,
        location,
        recommendation.chatId ?? null,
      );

      setRecommendation(result);
      // Add assistant response to chat
      setChatMessages([
        ...newMessages,
        {
          role: 'assistant',
          content: result.description,
        },
      ]);
    } catch (error) {
      console.error('Error refining recommendation:', error);
      Alert.alert('Error', 'Failed to get a different recommendation. Please try again.');
    } finally {
      setChatLoading(false);
    }
  };

  // Save current recommendation to saved meals list
  const handleSaveMeal = async () => {
    if (!recommendation || !location) return;

    const savedMeal: SavedMeal = {
      dishName: recommendation.dishName,
      restaurantName: recommendation.restaurantName,
      address: recommendation.address,
      coordinates: recommendation.coordinates || location,
      savedAt: Date.now(),
      description: recommendation.description,
      rating: recommendation.rating,
    };

    await addSavedMeal(savedMeal);
    Alert.alert('Saved!', 'This meal has been saved for later.');
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF6B6B" />
          <Text style={styles.loadingText}>Finding something perfect...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!recommendation || !location) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text>Failed to load recommendation</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (showChat) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.chatHeader}>
          <TouchableOpacity
            onPress={() => setShowChat(false)}
            style={styles.backButtonContainer}
          >
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>
          <Text style={styles.chatTitle}>Find Something Different</Text>
        </View>
        <KeyboardAvoidingView
          style={styles.chatBody}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
        >
          <ScrollView
            style={styles.chatMessages}
            contentContainerStyle={styles.chatMessagesContent}
            keyboardShouldPersistTaps="handled"
          >
            {chatMessages.map((msg, index) => (
              <View
                key={index}
                style={[
                  styles.chatMessage,
                  msg.role === 'user' ? styles.userMessage : styles.assistantMessage,
                ]}
              >
                <Text style={styles.chatMessageText}>{msg.content}</Text>
              </View>
            ))}
            {chatLoading && (
              <View style={[styles.chatMessage, styles.assistantMessage]}>
                <ActivityIndicator size="small" color="#4A90E2" />
              </View>
            )}
          </ScrollView>
          <View style={styles.chatInputContainer}>
            <TextInput
              style={styles.chatInput}
              placeholder="e.g., Less spicy, Closer, Cheaper..."
              value={chatInput}
              onChangeText={setChatInput}
              onSubmitEditing={handleSendChatMessage}
              editable={!chatLoading}
              returnKeyType="send"
            />
            <TouchableOpacity
              style={styles.sendButton}
              onPress={handleSendChatMessage}
              disabled={chatLoading || !chatInput.trim()}
            >
              <Text style={styles.sendButtonText}>Send</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
        <View style={styles.card}>
          <Text style={styles.dishName}>{recommendation.dishName}</Text>
          <Text style={styles.restaurantName}>{recommendation.restaurantName}</Text>
          
          <View style={styles.metaRow}>
            {recommendation.distance && (
              <Text style={styles.distance}>📍 {recommendation.distance} away</Text>
            )}
            {recommendation.rating && (
              <Text style={styles.rating}>⭐ {recommendation.rating}/5</Text>
            )}
          </View>
          <Text style={styles.address}>{recommendation.address}</Text>
        </View>

        {recommendation.coordinates && (
          <MapPreview
            latitude={recommendation.coordinates.latitude}
            longitude={recommendation.coordinates.longitude}
            restaurantName={recommendation.restaurantName}
          />
        )}

        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.actionButton} onPress={handleOpenMaps}>
            <Text style={styles.actionButtonText}>📍 Open in Maps</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton} onPress={handleShowDifferent}>
            <Text style={styles.actionButtonText}>🔄 Show Me Something Different</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton} onPress={handleSaveMeal}>
            <Text style={styles.actionButtonText}>💾 Save for Next Time</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
  },
  card: {
    backgroundColor: '#f9f9f9',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  dishName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 6,
  },
  restaurantName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#4A90E2',
    marginBottom: 10,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 8,
  },
  distance: {
    fontSize: 14,
    color: '#666',
  },
  rating: {
    fontSize: 14,
    color: '#666',
  },
  address: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
  },
  buttonContainer: {
    gap: 12,
    marginTop: 20,
  },
  actionButton: {
    backgroundColor: '#FF6B6B',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  chatBody: {
    flex: 1,
  },
  backButtonContainer: {
    padding: 8,
    marginRight: 8,
  },
  backButtonText: {
    fontSize: 16,
    color: '#999',
  },
  chatTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  chatMessages: {
    flex: 1,
    padding: 16,
  },
  chatMessagesContent: {
    paddingBottom: 12,
  },
  chatMessage: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    maxWidth: '80%',
  },
  userMessage: {
    backgroundColor: '#FF6B6B',
    alignSelf: 'flex-end',
  },
  assistantMessage: {
    backgroundColor: '#f0f0f0',
    alignSelf: 'flex-start',
  },
  chatMessageText: {
    fontSize: 16,
    color: '#333',
  },
  chatInputContainer: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    gap: 8,
  },
  chatInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
  },
  sendButton: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    justifyContent: 'center',
  },
  sendButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

