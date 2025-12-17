/**
 * MapPreview - Displays restaurant location on a map
 * Shows a static map view with a marker at the restaurant coordinates
 */
import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

interface MapPreviewProps {
  latitude: number;
  longitude: number;
  restaurantName?: string;
}

export function MapPreview({ latitude, longitude, restaurantName }: MapPreviewProps) {
  return (
    <View style={styles.container}>
      <MapView
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        // Set initial and current region with tight zoom for restaurant location
        initialRegion={{
          latitude,
          longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        region={{
          latitude,
          longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
      >
        {/* Marker at restaurant location */}
        <Marker
          coordinate={{ latitude, longitude }}
          title={restaurantName || 'Restaurant Location'}
        />
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    overflow: 'hidden',
    marginVertical: 16,
  },
  map: {
    width: '100%',
    height: '100%',
  },
});







