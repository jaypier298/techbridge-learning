// Learning progress store using localStorage for persistence
// Now with optional Python backend API integration

import { api, Progress, UserStats } from '@/app/services/api';

export interface LearningProgress {
  userName: string;
  odei?: number;
  skillLevel: 'newcomer' | 'beginner' | 'intermediate' | 'advanced';
  completedVideos: string[];
  completedQuizzes: { quizId: string; score: number; total: number; date: string }[];
  masteredSkills: string[];
  learningStreak: number;
  lastActiveDate: string;
  totalLearningMinutes: number;
  safetyChecksCompleted: number;
  interests: string[];
}

const STORAGE_KEY = 'techbridge_progress';
const USER_ID_KEY = 'techbridge_user_id';

// Track if API is available
let apiAvailable: boolean | null = null;
let currentUserId: number | null = null;

const defaultProgress: LearningProgress = {
  userName: '',
  odei: undefined,
  skillLevel: 'newcomer',
  completedVideos: [],
  completedQuizzes: [],
  masteredSkills: [],
  learningStreak: 0,
  lastActiveDate: '',
  totalLearningMinutes: 0,
  safetyChecksCompleted: 0,
  interests: [],
};

/**
 * Check if the Python backend API is available
 */
export async function checkAPIAvailability(): Promise<boolean> {
  if (apiAvailable !== null) return apiAvailable;

  try {
    await api.health.check();
    apiAvailable = true;
    console.log('✅ Python backend API is available');
    return true;
  } catch {
    apiAvailable = false;
    console.log('ℹ️ Python backend not available, using localStorage');
    return false;
  }
}

/**
 * Get the current user ID from localStorage
 */
export function getCurrentUserId(): number | null {
  if (currentUserId) return currentUserId;

  const stored = localStorage.getItem(USER_ID_KEY);
  if (stored) {
    currentUserId = parseInt(stored, 10);
    return currentUserId;
  }
  return null;
}

/**
 * Set the current user ID
 */
function setCurrentUserId(userId: number): void {
  currentUserId = userId;
  localStorage.setItem(USER_ID_KEY, userId.toString());
}

/**
 * Convert API progress to local format
 */
function apiProgressToLocal(apiProgress: Progress, userName: string): LearningProgress {
  return {
    userName,
    odei: apiProgress.user_id,
    skillLevel: 'beginner', // Will be calculated
    completedVideos: apiProgress.completed_videos || [],
    completedQuizzes: apiProgress.completed_quizzes?.map((q: string) => ({
      quizId: q,
      score: 0,
      total: 0,
      date: '',
    })) || [],
    masteredSkills: apiProgress.mastered_skills || [],
    learningStreak: apiProgress.learning_streak || 0,
    lastActiveDate: apiProgress.last_learning_date || '',
    totalLearningMinutes: apiProgress.total_learning_time || 0,
    safetyChecksCompleted: apiProgress.safety_checks_completed || 0,
    interests: [],
  };
}

export function loadProgress(): LearningProgress {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const progress = JSON.parse(stored) as LearningProgress;
      // Update streak based on last active date
      const today = new Date().toDateString();
      const yesterday = new Date(Date.now() - 86400000).toDateString();

      if (progress.lastActiveDate === today) {
        // Already active today, keep streak
      } else if (progress.lastActiveDate === yesterday) {
        // Was active yesterday, increment streak
        progress.learningStreak += 1;
        progress.lastActiveDate = today;
        saveProgress(progress);
      } else if (progress.lastActiveDate) {
        // Streak broken
        progress.learningStreak = 1;
        progress.lastActiveDate = today;
        saveProgress(progress);
      }

      return progress;
    }
  } catch (e) {
    console.error('Failed to load progress:', e);
  }
  return { ...defaultProgress, lastActiveDate: new Date().toDateString(), learningStreak: 1 };
}

export function saveProgress(progress: LearningProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch (e) {
    console.error('Failed to save progress:', e);
  }
}

export function markVideoCompleted(videoId: string): LearningProgress {
  const progress = loadProgress();
  if (!progress.completedVideos.includes(videoId)) {
    progress.completedVideos.push(videoId);
    progress.totalLearningMinutes += 10; // Approximate video length
    updateSkillLevel(progress);
    saveProgress(progress);

    // Also sync with API if available
    const userId = getCurrentUserId();
    if (apiAvailable && userId) {
      api.progress.markVideoCompleted(userId, videoId).catch(console.error);
    }
  }
  return progress;
}

export function saveQuizResult(quizId: string, score: number, total: number): LearningProgress {
  const progress = loadProgress();
  progress.completedQuizzes.push({
    quizId,
    score,
    total,
    date: new Date().toISOString(),
  });

  // If scored 80% or higher, mark skill as mastered
  if (score / total >= 0.8) {
    const skillId = quizId.replace('-quiz', '');
    if (!progress.masteredSkills.includes(skillId)) {
      progress.masteredSkills.push(skillId);
    }
  }

  updateSkillLevel(progress);
  saveProgress(progress);

  // Also sync with API if available
  const userId = getCurrentUserId();
  if (apiAvailable && userId) {
    api.progress.saveQuizResult(userId, quizId, score, total).catch(console.error);
  }

  return progress;
}

export function incrementSafetyChecks(): LearningProgress {
  const progress = loadProgress();
  progress.safetyChecksCompleted += 1;
  saveProgress(progress);
  return progress;
}

export async function setUserName(name: string): Promise<LearningProgress> {
  const progress = loadProgress();
  progress.userName = name;

  // Try to create/get user from API
  const isApiAvailable = await checkAPIAvailability();
  if (isApiAvailable) {
    try {
      const response = await api.user.createOrGet(name);
      setCurrentUserId(response.user.id);

      // Merge API progress with local progress
      if (!response.isNewUser && response.progress) {
        const apiProgress = apiProgressToLocal(response.progress, name);
        // Merge - keep the higher values
        progress.completedVideos = [...new Set([...progress.completedVideos, ...apiProgress.completedVideos])];
        progress.masteredSkills = [...new Set([...progress.masteredSkills, ...apiProgress.masteredSkills])];
        progress.learningStreak = Math.max(progress.learningStreak, apiProgress.learningStreak);
        progress.safetyChecksCompleted = Math.max(progress.safetyChecksCompleted, apiProgress.safetyChecksCompleted);
      }

      console.log('✅ User synced with Python backend, ID:', response.user.id);
    } catch (error) {
      console.error('Failed to sync with API:', error);
    }
  }

  saveProgress(progress);
  return progress;
}

export function addInterest(interest: string): LearningProgress {
  const progress = loadProgress();
  if (!progress.interests.includes(interest)) {
    progress.interests.push(interest);
    saveProgress(progress);
  }
  return progress;
}

function updateSkillLevel(progress: LearningProgress): void {
  const totalActivities = progress.completedVideos.length + progress.completedQuizzes.length;
  const masteredCount = progress.masteredSkills.length;

  if (masteredCount >= 5 || totalActivities >= 20) {
    progress.skillLevel = 'advanced';
  } else if (masteredCount >= 3 || totalActivities >= 10) {
    progress.skillLevel = 'intermediate';
  } else if (totalActivities >= 3) {
    progress.skillLevel = 'beginner';
  } else {
    progress.skillLevel = 'newcomer';
  }
}

export function getRecommendedContent(progress: LearningProgress): string[] {
  const recommendations: string[] = [];

  // Recommend based on skill level
  if (progress.skillLevel === 'newcomer') {
    recommendations.push('email-basics', 'computer-basics', 'internet-safety');
  } else if (progress.skillLevel === 'beginner') {
    recommendations.push('video-calls', 'online-shopping', 'social-media-basics');
  } else if (progress.skillLevel === 'intermediate') {
    recommendations.push('ai-introduction', 'smart-home', 'workplace-tools');
  } else {
    recommendations.push('advanced-security', 'ai-applications', 'digital-wellness');
  }

  // Filter out already completed content
  return recommendations.filter(id => !progress.completedVideos.includes(id));
}

export function resetProgress(): void {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(USER_ID_KEY);
  currentUserId = null;
}

// ============================================================================
// New API-powered functions
// ============================================================================

/**
 * Get detailed user stats from Python backend
 */
export async function getUserStats(): Promise<UserStats | null> {
  const userId = getCurrentUserId();
  if (!apiAvailable || !userId) return null;

  try {
    return await api.analytics.getStats(userId);
  } catch (error) {
    console.error('Failed to get user stats:', error);
    return null;
  }
}

/**
 * Get personalized recommendations from Python backend
 */
export async function getRecommendations(): Promise<any[]> {
  const userId = getCurrentUserId();
  if (!apiAvailable || !userId) return [];

  try {
    const response = await api.analytics.getRecommendations(userId);
    return response.recommendations;
  } catch (error) {
    console.error('Failed to get recommendations:', error);
    return [];
  }
}

/**
 * Get learning insights from Python backend
 */
export async function getInsights(): Promise<any | null> {
  const userId = getCurrentUserId();
  if (!apiAvailable || !userId) return null;

  try {
    return await api.analytics.getInsights(userId);
  } catch (error) {
    console.error('Failed to get insights:', error);
    return null;
  }
}

/**
 * Analyze text for scams using Python backend
 */
export async function analyzeScamWithAPI(content: string): Promise<any | null> {
  const userId = getCurrentUserId();

  // Always try API first for scam detection (it's more powerful)
  try {
    const result = await api.scam.analyze(content, userId || undefined);

    // Increment local counter too
    if (userId) {
      incrementSafetyChecks();
    }

    return result;
  } catch (error) {
    console.error('API scam analysis failed, using local:', error);
    return null; // Will fall back to local analysis
  }
}
