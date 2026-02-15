/**
 * TechBridge API Client
 * Connects the React frontend to the Python Flask backend
 */

// API base URL - change this when deploying
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Generic fetch wrapper with error handling
 */
async function fetchAPI<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;

  const defaultOptions: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const response = await fetch(url, { ...defaultOptions, ...options });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

// ============================================================================
// User API
// ============================================================================

export interface User {
  id: number;
  name: string;
  created_at: string;
  last_active: string;
  skill_level: string;
}

export interface Progress {
  id: number;
  user_id: number;
  completed_videos: string[];
  completed_quizzes: string[];
  mastered_skills: string[];
  learning_streak: number;
  last_learning_date: string | null;
  total_learning_time: number;
  safety_checks_completed: number;
}

export interface UserResponse {
  user: User;
  progress: Progress;
  isNewUser: boolean;
}

export const userAPI = {
  /**
   * Create a new user or get existing user by name
   */
  async createOrGet(name: string): Promise<UserResponse> {
    return fetchAPI<UserResponse>('/users', {
      method: 'POST',
      body: JSON.stringify({ name }),
    });
  },

  /**
   * Get user by ID
   */
  async getById(userId: number): Promise<UserResponse> {
    return fetchAPI<UserResponse>(`/users/${userId}`);
  },
};

// ============================================================================
// Progress API
// ============================================================================

export const progressAPI = {
  /**
   * Get user's learning progress
   */
  async get(userId: number): Promise<Progress> {
    return fetchAPI<Progress>(`/progress/${userId}`);
  },

  /**
   * Mark a video as completed
   */
  async markVideoCompleted(userId: number, videoId: string): Promise<{ success: boolean; progress: Progress }> {
    return fetchAPI(`/progress/${userId}/video`, {
      method: 'POST',
      body: JSON.stringify({ videoId }),
    });
  },

  /**
   * Save quiz result
   */
  async saveQuizResult(
    userId: number,
    quizId: string,
    score: number,
    total: number
  ): Promise<{ success: boolean; progress: Progress; passed: boolean; skillMastered: string | null }> {
    return fetchAPI(`/progress/${userId}/quiz`, {
      method: 'POST',
      body: JSON.stringify({ quizId, score, total }),
    });
  },
};

// ============================================================================
// Scam Detection API
// ============================================================================

export interface ScamAnalysisResult {
  isLikelyScam: boolean;
  riskScore: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  concerns: string[];
  safetyTips: string[];
  detectedPatterns: string[];
  explanation: string;
}

export interface QuickScamResult {
  isScam: boolean;
  message: string;
}

export const scamAPI = {
  /**
   * Analyze content for scam indicators
   */
  async analyze(content: string, userId?: number): Promise<ScamAnalysisResult> {
    return fetchAPI<ScamAnalysisResult>('/scam/analyze', {
      method: 'POST',
      body: JSON.stringify({ content, userId }),
    });
  },

  /**
   * Get quick yes/no scam verdict
   */
  async quickCheck(content: string): Promise<QuickScamResult> {
    return fetchAPI<QuickScamResult>('/scam/quick-check', {
      method: 'POST',
      body: JSON.stringify({ content }),
    });
  },

  /**
   * Get user's scam check history
   */
  async getHistory(userId: number, limit: number = 10): Promise<{ history: any[]; count: number }> {
    return fetchAPI(`/scam/history/${userId}?limit=${limit}`);
  },
};

// ============================================================================
// Analytics API
// ============================================================================

export interface UserStats {
  totalVideosCompleted: number;
  totalQuizzesCompleted: number;
  masteredSkills: number;
  masteredSkillsList: string[];
  learningStreak: number;
  streakStatus: string;
  totalLearningTime: number;
  totalLearningTimeFormatted: string;
  averageSessionLength: number;
  averageSessionFormatted: string;
  safetyChecksCompleted: number;
  videosByCategory: Record<string, number>;
  learningVelocity: number;
  sessionsThisMonth: number;
  skillLevel: string;
}

export interface Recommendation {
  type: string;
  title: string;
  description: string;
  action: string;
  category?: string;
  priority: number;
  progress?: number;
}

export interface LearningInsight {
  type: string;
  title: string;
  description: string;
  icon: string;
}

export interface Insights {
  hasData: boolean;
  preferredTime?: string;
  mostActiveDay?: string;
  consistencyScore?: number;
  totalSessions?: number;
  insights?: LearningInsight[];
  message?: string;
}

export const analyticsAPI = {
  /**
   * Get comprehensive user stats
   */
  async getStats(userId: number): Promise<UserStats> {
    return fetchAPI<UserStats>(`/analytics/${userId}/stats`);
  },

  /**
   * Get personalized recommendations
   */
  async getRecommendations(userId: number): Promise<{ recommendations: Recommendation[]; count: number }> {
    return fetchAPI(`/analytics/${userId}/recommendations`);
  },

  /**
   * Get learning insights
   */
  async getInsights(userId: number): Promise<Insights> {
    return fetchAPI<Insights>(`/analytics/${userId}/insights`);
  },

  /**
   * Get progress chart data
   */
  async getProgressChart(userId: number, days: number = 30): Promise<{ data: any[]; days: number }> {
    return fetchAPI(`/analytics/${userId}/progress-chart?days=${days}`);
  },
};

// ============================================================================
// Session API
// ============================================================================

export const sessionAPI = {
  /**
   * Start a new learning session
   */
  async start(userId: number): Promise<{ sessionId: number; startedAt: string }> {
    return fetchAPI(`/sessions/${userId}/start`, { method: 'POST' });
  },

  /**
   * End a learning session
   */
  async end(sessionId: number): Promise<{ success: boolean; endedAt: string }> {
    return fetchAPI(`/sessions/${sessionId}/end`, { method: 'POST' });
  },

  /**
   * Log activity in session
   */
  async logActivity(sessionId: number, activity: string): Promise<{ success: boolean }> {
    return fetchAPI(`/sessions/${sessionId}/activity`, {
      method: 'POST',
      body: JSON.stringify({ activity }),
    });
  },
};

// ============================================================================
// Content API
// ============================================================================

export interface VideoLesson {
  id: string;
  title: string;
  description: string;
  duration: string;
  difficulty: string;
  category: string;
  thumbnail: string;
}

export interface Quiz {
  id: string;
  skillId: string;
  title: string;
  questions: {
    question: string;
    options: string[];
    correctAnswer: number;
  }[];
}

export const contentAPI = {
  /**
   * Get all video lessons
   */
  async getVideos(category?: string): Promise<{ videos: VideoLesson[]; count: number }> {
    const params = category ? `?category=${category}` : '';
    return fetchAPI(`/content/videos${params}`);
  },

  /**
   * Get a specific video
   */
  async getVideo(videoId: string): Promise<VideoLesson> {
    return fetchAPI<VideoLesson>(`/content/videos/${videoId}`);
  },

  /**
   * Get all quizzes
   */
  async getQuizzes(skillId?: string): Promise<{ quizzes: Quiz[]; count: number }> {
    const params = skillId ? `?skillId=${skillId}` : '';
    return fetchAPI(`/content/quizzes${params}`);
  },

  /**
   * Get a specific quiz
   */
  async getQuiz(quizId: string): Promise<Quiz> {
    return fetchAPI<Quiz>(`/content/quizzes/${quizId}`);
  },
};

// ============================================================================
// Health Check
// ============================================================================

export const healthAPI = {
  /**
   * Check if API is healthy
   */
  async check(): Promise<{ status: string; service: string; timestamp: string }> {
    return fetchAPI('/health');
  },
};

// Export everything as a single API object
export const api = {
  user: userAPI,
  progress: progressAPI,
  scam: scamAPI,
  analytics: analyticsAPI,
  session: sessionAPI,
  content: contentAPI,
  health: healthAPI,
};

export default api;
