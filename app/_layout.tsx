/**
 * Root layout - Sets up app-wide providers and navigation structure
 * Wraps app with necessary context providers and gesture handlers
 */
import { Stack } from 'expo-router';
import { AppProvider } from '../context/AppContext';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import 'react-native-reanimated';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AppProvider>
          <Stack
            screenOptions={{
              headerShown: false,
              animation: 'slide_from_right',
            }}
          >
            <Stack.Screen name="index" />
            <Stack.Screen name="swipe" />
            <Stack.Screen name="recommendation" />
            <Stack.Screen name="saved" />
            <Stack.Screen name="dietary-restrictions" />
          </Stack>
        </AppProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}


