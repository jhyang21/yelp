/**
 * QuestionFlowService - Service for managing question flow sessions
 * Handles session creation, question retrieval, answer submission, and outcome logging
 */
import { apiClient } from './apiClient';

export interface QuestionResponse {
  question_id: string;
  prompt: string;
  answer_type: 'ternary' | 'multi_choice';
  answers: string[];
}

export interface SessionState {
  questions_asked: number;
  entropy: number;
}

export interface RecommendationResponse {
  primary: {
    name: string;
    cuisine: string[];
    course: string[];
    probability: number;
    [key: string]: any;
  };
  alternatives: Array<{
    name: string;
    probability: number;
    [key: string]: any;
  }>;
}

export interface CreateSessionResponse {
  session_id: string;
  question?: QuestionResponse;
  recommendation?: RecommendationResponse;
}

export interface AnswerResponse {
  question?: QuestionResponse;
  recommendation?: RecommendationResponse;
  session_state?: SessionState;
}

export class QuestionFlowService {
  /**
   * Create a new question flow session
   * Returns session ID and optionally a question or immediate recommendation
   */
  static async createSession(options?: {
    timestamp?: string;
    local_timestamp?: string;
    timezone_offset_minutes?: number;
    timezone?: string;
  }): Promise<CreateSessionResponse> {
    const response = await apiClient.post<CreateSessionResponse>('/sessions', {
      ...options,
    });
    return response.data;
  }

  /**
   * Get the next question for a session without submitting an answer
   */
  static async getNextQuestion(sessionId: string): Promise<AnswerResponse> {
    const response = await apiClient.get<AnswerResponse>(`/sessions/${sessionId}/question`);
    return response.data;
  }

  /**
   * Submit an answer to current question
   * Returns next question or recommendation if enough information gathered
   */
  static async submitAnswer(
    sessionId: string,
    answer: string,
    options?: {
      timestamp?: string;
      local_timestamp?: string;
      timezone_offset_minutes?: number;
      timezone?: string;
      answer_event_id?: string;
    }
  ): Promise<AnswerResponse> {
    const response = await apiClient.post<AnswerResponse>(`/sessions/${sessionId}/answer`, {
      answer,
      ...options,
    });
    return response.data;
  }

  /**
   * Force get recommendation without answering more questions
   */
  static async getRecommendation(
    sessionId: string
  ): Promise<{ recommendation: RecommendationResponse }> {
    const response = await apiClient.get<{ recommendation: RecommendationResponse }>(
      `/sessions/${sessionId}/recommendation`
    );
    return response.data;
  }

  /**
   * Log final outcome for analytics (selected, abandoned, or different requested)
   */
  static async logOutcome(
    sessionId: string,
    outcome: 'selected' | 'abandoned' | 'different_requested',
    selectedDishId?: string
  ): Promise<void> {
    await apiClient.post(`/sessions/${sessionId}/log`, {
        outcome,
      selected_dish_id: selectedDishId,
        timestamp: new Date().toISOString(),
    });
  }
}
