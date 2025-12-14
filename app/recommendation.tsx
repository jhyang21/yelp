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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Location from 'expo-location';
import { MapPreview } from '../components/MapPreview';
import { YelpService } from '../services/yelpService';
import { useAppContext } from '../context/AppContext';
import { RecommendationResult } from '../types';
import { SavedMeal } from '../types';

export default function RecommendationScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { addSavedMeal, addPastCraving, dietaryRestrictions } = useAppContext();
  const [loading, setLoading] = useState(true);
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [recommendation, setRecommendation] = useState<RecommendationResult | null>(null);
  const [showChat, setShowChat] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  useEffect(() => {
    loadLocationAndFetchRecommendation();
  }, []);

  const loadLocationAndFetchRecommendation = async () => {
    try {
      setLoading(true);
      
      // Request location permission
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

      // Fetch recommendation
      const preferences = (params.preferences as string) || '';
      const craving = (params.craving as string) || '';

      const result = await YelpService.fetchRecommendation(
        {
          location: loc,
          preferences,
          craving,
        },
        dietaryRestrictions.restrictions,
        dietaryRestrictions.hasNoRestrictions
      );

      setRecommendation(result);
      setChatMessages([
        {
          role: 'assistant',
          content: `I recommend ${result.dishName} at ${result.restaurantName}. ${result.description}`,
        },
      ]);
    } catch (error) {
      console.error('Error loading recommendation:', error);
      Alert.alert('Error', 'Failed to load recommendation. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenMaps = () => {
    if (!recommendation || !location) return;

    const { latitude, longitude } = recommendation.coordinates || location;
    const url = `geo:${latitude},${longitude}?q=${encodeURIComponent(
      recommendation.restaurantName + ' ' + recommendation.address
    )}`;
    
    Linking.openURL(url).catch(() => {
      // Fallback to web maps
      Linking.openURL(
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          recommendation.restaurantName + ' ' + recommendation.address
        )}`
      );
    });
  };

  const handleShowDifferent = () => {
    setShowChat(true);
  };

  const handleSendChatMessage = async () => {
    if (!chatInput.trim() || !recommendation || !location) return;

    const userMessage = chatInput.trim();
    setChatInput('');
    setChatLoading(true);

    const newMessages = [...chatMessages, { role: 'user' as const, content: userMessage }];
    setChatMessages(newMessages);

    try {
      const preferences = (params.preferences as string) || '';
      const craving = (params.craving as string) || '';

      const result = await YelpService.refineRecommendation(
        newMessages,
        userMessage,
        location,
        preferences,
        craving,
        dietaryRestrictions.restrictions,
        dietaryRestrictions.hasNoRestrictions
      );

      setRecommendation(result);
      setChatMessages([
        ...newMessages,
        {
          role: 'assistant',
          content: `Here's a different option: ${result.dishName} at ${result.restaurantName}. ${result.description}`,
        },
      ]);
    } catch (error) {
      console.error('Error refining recommendation:', error);
      Alert.alert('Error', 'Failed to get a different recommendation. Please try again.');
    } finally {
      setChatLoading(false);
    }
  };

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
    if (params.craving) {
      await addPastCraving(params.craving as string);
    }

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
          <TouchableOpacity onPress={() => setShowChat(false)}>
            <Text style={styles.backButton}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.chatTitle}>Find Something Different</Text>
        </View>
        <ScrollView style={styles.chatMessages}>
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
          />
          <TouchableOpacity
            style={styles.sendButton}
            onPress={handleSendChatMessage}
            disabled={chatLoading || !chatInput.trim()}
          >
            <Text style={styles.sendButtonText}>Send</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
        <View style={styles.card}>
          <Text style={styles.dishName}>{recommendation.dishName}</Text>
          <Text style={styles.restaurantName}>{recommendation.restaurantName}</Text>
          <Text style={styles.description}>{recommendation.description}</Text>
          
          {recommendation.distance && (
            <Text style={styles.distance}>📍 {recommendation.distance} away</Text>
          )}
          {recommendation.rating && (
            <Text style={styles.rating}>⭐ {recommendation.rating}/5</Text>
          )}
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
    padding: 20,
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
    marginBottom: 8,
  },
  restaurantName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#4A90E2',
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    marginBottom: 12,
  },
  distance: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  rating: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  address: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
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
  backButton: {
    fontSize: 16,
    color: '#4A90E2',
    marginRight: 16,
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

