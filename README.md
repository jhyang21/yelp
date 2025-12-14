# Meal Decision App

A mobile application that helps users quickly decide what to eat through a fun, swipe-based interface integrated with Yelp AI.

## Features

- **Swipe-Based Decision Flow**: Choose between two options by swiping to gradually narrow down preferences
- **Craving Input**: Optionally enter cravings at the start or mid-flow
- **Yelp AI Integration**: Get personalized restaurant and dish recommendations based on your preferences
- **Chat Refinement**: Ask for different options through natural conversation
- **Save Favorites**: Save meals you love for later
- **Maps Integration**: Open restaurant locations in your default maps app

## Tech Stack

- **React Native** with **Expo**
- **Expo Router** for navigation
- **React Native Reanimated** & **Gesture Handler** for smooth swipe animations
- **React Native Maps** for location display
- **AsyncStorage** for local data persistence
- **Yelp AI Chat API** for recommendations

## Setup Instructions

### Prerequisites

- **Node.js (v20.19.4 or higher)** - Required for React Native 0.81.5 and Metro bundler
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (for Mac) or Android Studio (for Android development)

**Note**: If you see engine warnings during installation, update Node.js from [nodejs.org](https://nodejs.org/)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd yelp
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Yelp API Key**
   
   Create a `.env` file in the root directory:
   ```bash
   EXPO_PUBLIC_YELP_API_KEY=your_yelp_api_key_here
   ```
   
   **Note**: Replace `your_yelp_api_key_here` with your actual Yelp API key. You can get one from [Yelp's Developer Portal](https://www.yelp.com/developers).

4. **Start the development server**
   ```bash
   npm start
   ```

5. **Run on a device/simulator**
   - Press `i` for iOS simulator
   - Press `a` for Android emulator
   - Scan QR code with Expo Go app on your physical device

## Project Structure

```
yelp/
├── app/                    # Expo Router screens
│   ├── _layout.tsx        # Root layout with navigation
│   ├── index.tsx          # Home screen
│   ├── swipe.tsx          # Swipe flow screen
│   ├── recommendation.tsx # Recommendation screen with chat
│   └── saved.tsx          # Saved meals screen
├── components/            # Reusable components
│   ├── CardItem.tsx       # Individual swipe card option
│   ├── CravingModal.tsx   # Modal for craving input
│   ├── MapPreview.tsx     # Map component for restaurant location
│   └── SwipeDeck.tsx      # Main swipe deck with gestures
├── services/              # Business logic services
│   ├── storageService.ts  # AsyncStorage wrapper
│   ├── scoringService.ts  # Preference scoring logic
│   └── yelpService.ts     # Yelp API integration
├── hooks/                 # Custom React hooks
│   └── useScoring.ts      # Scoring state management
├── context/               # React Context
│   └── AppContext.tsx     # Global app state
├── constants/             # Constants and configuration
│   ├── config.ts          # API keys and endpoints
│   └── swipeCards.ts      # Swipe card definitions
└── types/                 # TypeScript type definitions
    └── index.ts           # Shared types
```

## Usage

### Basic Flow

1. **Home Screen**: Choose "Start Fresh" or "I Have a Craving"
2. **Swipe Flow**: Swipe left or right on 8-12 choice cards
3. **Summary**: Review your preferences
4. **Recommendation**: Get a personalized dish and restaurant suggestion
5. **Actions**:
   - Open in Maps
   - Ask for something different (chat interface)
   - Save for later

### Adding API Key

The app uses a placeholder API key by default. To use the Yelp AI API:

1. Get your API key from [Yelp Developers](https://www.yelp.com/developers)
2. Create a `.env` file in the root directory
3. Add: `EXPO_PUBLIC_YELP_API_KEY=your_key_here`
4. Restart the Expo development server

**Note**: Without a valid API key, the app will return mock data for testing.

## Configuration

### Swipe Cards

Edit `constants/swipeCards.ts` to customize the decision cards shown during the swipe flow.

### Card Count

Adjust `CARD_COUNT` in `constants/config.ts` to change how many cards are shown (default: 8).

## Development Notes

- The app uses local storage only (no backend required)
- Location permissions are requested at runtime
- Maps require a Google Maps API key for full functionality (optional)
- The Yelp API integration includes error handling and fallback mock data

## Building for Production

See [Expo's documentation](https://docs.expo.dev/build/introduction/) for building production apps.

```bash
# For iOS
eas build --platform ios

# For Android
eas build --platform android
```

## License

[Add your license here]


