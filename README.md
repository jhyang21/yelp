# What Should I Eat?

A React Native mobile application that helps users discover restaurant recommendations through interactive preference selection and AI-powered question flows.

## Features

- **Question Flow**: Interactive Q&A session that learns user preferences through targeted questions
- **Swipe Cards**: Card-based preference selection where users choose between two options
- **Restaurant Recommendations**: Location-based restaurant suggestions powered by Yelp API
- **Chat Refinement**: Interactive chat interface to refine recommendations (e.g., "less spicy", "closer", "cheaper")
- **Saved Meals**: Save favorite recommendations for later viewing
- **Dietary Restrictions**: Manage dietary preferences and restrictions for personalized recommendations
- **Map Integration**: View restaurant locations on interactive maps

## Tech Stack

- **Framework**: React Native with Expo
- **Navigation**: Expo Router (file-based routing)
- **State Management**: React Context API
- **Storage**: AsyncStorage for persistent data
- **Maps**: react-native-maps
- **Animations**: react-native-reanimated
- **API Client**: Axios
- **Language**: TypeScript

## Project Structure

```
app/                    # Screen components (Expo Router)
  index.tsx            # Home screen
  question-flow.tsx    # Interactive Q&A session
  recommendation.tsx   # Restaurant recommendation display
  saved.tsx            # Saved meals list
  swipe.tsx            # Card-based preference selection
  dietary-restrictions.tsx  # Dietary preferences management
  _layout.tsx          # Root layout with providers

components/            # Reusable UI components
  CardItem.tsx        # Individual swipe card
  SwipeDeck.tsx       # Animated card deck
  CravingModal.tsx    # Modal for entering cravings
  DietaryRestrictionsModal.tsx  # Modal for restrictions
  MapPreview.tsx      # Map display component

services/              # Business logic and API services
  apiClient.ts        # Axios instance configuration
  yelpService.ts      # Yelp API integration
  questionFlowService.ts  # Question flow API
  scoringService.ts   # Preference scoring logic
  storageService.ts    # AsyncStorage operations

hooks/                 # Custom React hooks
  useScoring.ts       # Preference scoring state management

context/               # React Context providers
  AppContext.tsx      # Global app state

types/                 # TypeScript type definitions
  index.ts

constants/             # Configuration and constants
  config.ts           # API URLs, storage keys
  swipeCards.ts       # Swipe card definitions
```

## Setup

### Prerequisites

- Node.js >= 20.19.4
- npm or yarn
- Expo CLI
- iOS Simulator (for Mac) or Android Emulator

### Installation

#### Demo installation (Android APK)

If you're installing for demo purposes (without cloning/running Expo), download and install the APK directly:

- **APK download link**: `https://storage.googleapis.com/what-should-i-eat-apk/application-2faeb9bc-6559-4f9d-99f8-10cc8377e75d.apk`
- **Install**: Open the downloaded `.apk` on your Android device and follow the prompts (you may need to allow installs from unknown sources).

1. Clone the repository:
```bash
git clone <repository-url>
cd what-should-i-eat
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
Create a `.env` file in the root directory:
```
EXPO_PUBLIC_API_BASE_URL=https://yelp-question-backend-203333804138.us-west1.run.app
```

4. Start the development server:
```bash
npm start
```

5. Run on your preferred platform:
```bash
npm run ios      # iOS Simulator
npm run android  # Android Emulator
npm run web      # Web browser
```

## Architecture

### State Management

The app uses React Context API for global state management:
- **AppContext**: Manages saved meals, past cravings, and dietary restrictions
- **Local State**: Screen-specific state managed with React hooks

### Data Flow

1. **Preference Collection**:
   - User selects preferences via question flow or swipe cards
   - Preferences are scored and aggregated
   - Summary is generated for API requests

2. **Recommendation Fetching**:
   - Location is requested from device
   - Preferences and dietary restrictions are sent to backend
   - Backend queries Yelp API and returns recommendation

3. **Refinement**:
   - User provides feedback via chat interface
   - Backend refines recommendation based on feedback
   - Updated recommendation is displayed

### Storage

- **AsyncStorage**: Used for persistent data
  - Saved meals
  - Past cravings (last 10)
  - Dietary restrictions

### API Integration

The backend API implements an intelligent question-answer flow for dish recommendations:

- **Bayesian Inference**: Updates dish probabilities based on user answers using likelihood models
- **Information Gain Optimization**: Selects questions that maximize expected information gain
- **Dynamic Question Generation**: Creates cuisine and course questions at runtime based on current probabilities
- **Stopping Criteria**: Automatically determines when enough information has been gathered
- **Yelp Integration**: Fetches restaurant recommendations using Yelp AI Chat API

#### Key Features

- Time-of-day aware priors (breakfast dishes more likely in morning)
- Pacing rules to ensure question variety
- Idempotent answer processing
- Session persistence (Redis or in-memory)
- Comprehensive logging for analytics

#### API Endpoints

- **`POST /sessions`**: Create a new question flow session
- **`GET /sessions/:id/question`**: Get the next question for a session
- **`POST /sessions/:id/answer`**: Submit an answer and receive next question or recommendation
- **`GET /sessions/:id/recommendation`**: Force get recommendation without more questions
- **`POST /sessions/:id/log`**: Log session outcome for analytics
- **`POST /yelp/recommendation/by-dish`**: Fetch recommendation by dish name
- **`POST /yelp/recommendation/refine`**: Refine recommendation with user feedback

## Key Components

### Question Flow Screen
Manages interactive Q&A sessions with the backend. Displays questions, handles answers, and navigates to recommendations when ready.

### Swipe Deck Component
Animated card deck for preference selection. Uses react-native-reanimated for smooth animations and haptic feedback for user interactions.

### Recommendation Screen
Displays restaurant recommendations with map preview, chat interface for refinement, and options to save or open in maps.

## Configuration

### API Base URL
Set `EXPO_PUBLIC_API_BASE_URL` environment variable to your backend API URL.

### Storage Keys
Storage keys are defined in `constants/config.ts` and can be modified if needed.
