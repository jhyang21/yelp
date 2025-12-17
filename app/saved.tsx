/**
 * Saved meals screen - Displays list of saved restaurant recommendations
 * Supports viewing meal details and deleting saved meals
 */
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppContext } from '../context/AppContext';
import { SavedMeal } from '../types';
import { MapPreview } from '../components/MapPreview';

export default function SavedScreen() {
  const router = useRouter();
  const { savedMeals, loadSavedMeals, removeSavedMeal } = useAppContext();
  const [selectedMeal, setSelectedMeal] = useState<SavedMeal | null>(null);

  // Load saved meals from storage on mount
  useEffect(() => {
    loadSavedMeals();
  }, []);

  // Show meal detail view when user taps a meal card
  const handleMealPress = (meal: SavedMeal) => {
    setSelectedMeal(meal);
  };

  // Show confirmation dialog before deleting a saved meal
  const handleDelete = async (index: number) => {
    Alert.alert(
      'Delete Meal',
      'Are you sure you want to remove this saved meal?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await removeSavedMeal(index);
          },
        },
      ]
    );
  };

  // Format timestamp to readable date string
  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (selectedMeal) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.detailHeader}>
          <TouchableOpacity onPress={() => setSelectedMeal(null)} style={styles.backButtonContainer}>
            <Ionicons name="chevron-back" size={28} color="#4A90E2" />
          </TouchableOpacity>
        </View>
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
          <View style={styles.card}>
            <Text style={styles.dishName}>{selectedMeal.dishName}</Text>
            <Text style={styles.restaurantName}>{selectedMeal.restaurantName}</Text>
            {selectedMeal.description && (
              <Text style={styles.description}>{selectedMeal.description}</Text>
            )}
            {selectedMeal.rating && (
              <Text style={styles.rating}>⭐ {selectedMeal.rating}/5</Text>
            )}
            <Text style={styles.address}>{selectedMeal.address}</Text>
            <Text style={styles.savedDate}>Saved on {formatDate(selectedMeal.savedAt)}</Text>
          </View>

          {selectedMeal.coordinates && (
            <MapPreview
              latitude={selectedMeal.coordinates.latitude}
              longitude={selectedMeal.coordinates.longitude}
              restaurantName={selectedMeal.restaurantName}
            />
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (savedMeals.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButtonContainer}>
            <Ionicons name="chevron-back" size={28} color="#4A90E2" />
          </TouchableOpacity>
          <Text style={styles.title}>Saved Meals</Text>
        </View>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No saved meals yet</Text>
          <Text style={styles.emptySubtext}>Save meals you love to find them here later</Text>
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
        <Text style={styles.title}>Saved Meals</Text>
      </View>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.listContainer}>
        {savedMeals.map((meal, index) => (
          <TouchableOpacity
            key={index}
            style={styles.mealCard}
            onPress={() => handleMealPress(meal)}
          >
            <View style={styles.mealCardContent}>
              <View style={styles.mealCardHeader}>
                <Text style={styles.mealDishName}>{meal.dishName}</Text>
                <TouchableOpacity
                  onPress={() => handleDelete(index)}
                  style={styles.deleteButton}
                >
                  <Ionicons name="close" size={18} color="white" />
                </TouchableOpacity>
              </View>
              <Text style={styles.mealRestaurantName}>{meal.restaurantName}</Text>
              <Text style={styles.mealDate}>Saved on {formatDate(meal.savedAt)}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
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
  listContainer: {
    padding: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
  mealCard: {
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
  },
  mealCardContent: {
    padding: 16,
  },
  mealCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  mealDishName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  deleteButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#ff4444',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mealRestaurantName: {
    fontSize: 16,
    color: '#4A90E2',
    marginBottom: 4,
  },
  mealDate: {
    fontSize: 14,
    color: '#999',
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  contentContainer: {
    padding: 20,
  },
  card: {
    backgroundColor: '#f9f9f9',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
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
  savedDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 12,
    fontStyle: 'italic',
  },
});



