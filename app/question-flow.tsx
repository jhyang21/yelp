/**
 * Question flow screen - Interactive Q&A session to determine user preferences
 * Manages session lifecycle, displays questions, and navigates to recommendation when ready
 */
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { QuestionFlowService, QuestionResponse, RecommendationResponse } from '../services/questionFlowService';

export default function QuestionFlowScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<QuestionResponse | null>(null);
  const [questionsAsked, setQuestionsAsked] = useState(0);
  const [entropy, setEntropy] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Initialize question flow session on mount
  useEffect(() => {
    initializeSession();
  }, []);

  // Create new session and handle initial response (question or immediate recommendation)
  const initializeSession = async () => {
    try {
      setLoading(true);
      const response = await QuestionFlowService.createSession();
      setSessionId(response.session_id);

      // If backend already has enough info, navigate directly to recommendation
      if (response.recommendation) {
        handleRecommendation(response.recommendation);
      } else if (response.question) {
        setCurrentQuestion(response.question);
        setQuestionsAsked(0);
      }
    } catch (error) {
      console.error('Error initializing session:', error);
      Alert.alert('Error', 'Failed to start question flow. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Submit answer and handle response (next question or recommendation)
  const handleAnswer = async (answer: string) => {
    if (!sessionId || submitting) return;

    try {
      setSubmitting(true);
      const response = await QuestionFlowService.submitAnswer(sessionId, answer);

      // Navigate to recommendation if ready, otherwise show next question
      if (response.recommendation) {
        handleRecommendation(response.recommendation);
      } else if (response.question) {
        setCurrentQuestion(response.question);
        // Update session state for progress tracking
        if (response.session_state) {
          setQuestionsAsked(response.session_state.questions_asked);
          setEntropy(response.session_state.entropy);
        }
      }
    } catch (error) {
      console.error('Error submitting answer:', error);
      Alert.alert('Error', 'Failed to submit answer. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle recommendation received from question flow
  const handleRecommendation = async (recommendation: RecommendationResponse) => {
    // Log successful outcome for analytics
    if (sessionId) {
      try {
        await QuestionFlowService.logOutcome(sessionId, 'selected', recommendation.primary.name);
      } catch (error) {
        console.error('Error logging outcome:', error);
      }
    }

    // Navigate to recommendation screen with dish name from question flow
    router.push({
      pathname: '/recommendation',
      params: {
        dishName: recommendation.primary.name,
        fromQuestionFlow: 'true',
      },
    });
  };

  // Handle user abandoning the question flow
  const handleSkip = async () => {
    if (!sessionId) return;
    // Log abandonment for analytics
    try {
      await QuestionFlowService.logOutcome(sessionId, 'abandoned');
    } catch (error) {
      console.error('Error logging outcome:', error);
    }
    router.back();
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF6B6B" />
          <Text style={styles.loadingText}>Starting question flow...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!currentQuestion) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text>No question available</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
          <Text style={styles.skipButtonText}>Back</Text>
        </TouchableOpacity>
        <Text style={styles.progressText}>
          Question {questionsAsked + 1}
        </Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.questionPrompt}>{currentQuestion.prompt}</Text>

        <View style={styles.answersContainer}>
          {/* Render ternary (yes/no/maybe) questions with special card layout */}
          {currentQuestion.answers.length === 3 &&
          currentQuestion.answers.includes('yes') &&
          currentQuestion.answers.includes('no') &&
          (currentQuestion.answers.includes('not_sure') ||
            currentQuestion.answers.includes('maybe')) ? (
            <>
              <View style={styles.cardRow}>
                <TouchableOpacity
                  style={[
                    styles.answerCard,
                    styles.yesCard,
                    submitting && styles.answerButtonDisabled,
                  ]}
                  onPress={() => handleAnswer('yes')}
                  disabled={submitting}
                >
                  <Text style={styles.answerCardText}>Yes</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.answerCard,
                    styles.noCard,
                    submitting && styles.answerButtonDisabled,
                  ]}
                  onPress={() => handleAnswer('no')}
                  disabled={submitting}
                >
                  <Text style={styles.answerCardText}>No</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity
                style={[
                  styles.smallOptionButton,
                  submitting && styles.answerButtonDisabled,
                ]}
                onPress={() => handleAnswer(
                  currentQuestion.answers.includes('not_sure')
                    ? 'not_sure'
                    : 'maybe'
                )}
                disabled={submitting}
              >
                <Text style={styles.smallOptionText}>
                  {currentQuestion.answers.includes('not_sure')
                    ? "I'm not sure"
                    : 'Maybe'}
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            // Render multi-choice questions as button list
            currentQuestion.answers.map((answer) => (
              <TouchableOpacity
                key={answer}
                style={[
                  styles.answerButton,
                  submitting && styles.answerButtonDisabled,
                ]}
                onPress={() => handleAnswer(answer)}
                disabled={submitting}
              >
                <Text style={styles.answerButtonText}>
                  {answer === 'not_sure' ? "I'm not sure" : answer}
                </Text>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Display confidence level based on entropy (lower entropy = higher confidence) */}
        {entropy !== null && (
          <Text style={styles.entropyText}>
            Confidence: {((1 - entropy / 10) * 100).toFixed(0)}%
          </Text>
        )}
      </View>

      {submitting && (
        <View style={styles.submittingOverlay}>
          <ActivityIndicator size="small" color="#FF6B6B" />
        </View>
      )}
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  skipButton: {
    padding: 8,
  },
  skipButtonText: {
    fontSize: 16,
    color: '#999',
  },
  progressText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  questionPrompt: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 40,
    textAlign: 'center',
  },
  answersContainer: {
    gap: 16,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  answerCard: {
    flex: 1,
    backgroundColor: '#FFF5F0',
    paddingVertical: 28,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
  },
  yesCard: {
    borderColor: '#4CAF50',
    backgroundColor: '#E9F8EC',
  },
  noCard: {
    borderColor: '#FF6B6B',
    backgroundColor: '#FFE9E9',
  },
  answerCardText: {
    fontSize: 22,
    fontWeight: '700',
    color: '#333',
  },
  smallOptionButton: {
    alignSelf: 'center',
    marginTop: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
  },
  smallOptionText: {
    fontSize: 16,
    color: '#555',
    fontWeight: '600',
  },
  answerButton: {
    backgroundColor: '#FF6B6B',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
  },
  answerButtonDisabled: {
    opacity: 0.6,
  },
  answerButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
    textTransform: 'capitalize',
  },
  entropyText: {
    marginTop: 24,
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  submittingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

