"""
Learning Analytics Module for TechBridge
Tracks user behavior, generates insights, and provides personalized recommendations
"""

from typing import Dict, List, Any, Optional
from datetime import datetime, timedelta
from collections import defaultdict
import json

from models import get_db_connection, LearningProgress, LearningSession


class LearningAnalytics:
    """
    Analyzes user learning patterns and generates personalized recommendations
    """

    # Skill categories and their related videos/content
    SKILL_CONTENT_MAP = {
        'email': ['email-basics', 'email-attachments', 'email-safety'],
        'safety': ['online-safety', 'password-security', 'scam-awareness'],
        'ai': ['ai-basics', 'smart-assistants', 'chatbots'],
        'shopping': ['online-shopping', 'secure-payments', 'price-comparison'],
        'social': ['social-media-basics', 'facebook-101', 'video-calls'],
    }

    # Learning paths for beginners
    BEGINNER_PATH = [
        ('email', 'Start with email basics - the foundation of online communication'),
        ('safety', 'Learn how to stay safe online'),
        ('shopping', 'Master secure online shopping'),
        ('ai', 'Understand AI and smart assistants'),
        ('social', 'Connect with family through social media'),
    ]

    def __init__(self):
        """Initialize the analytics engine"""
        pass

    def get_user_stats(self, user_id: int) -> Dict[str, Any]:
        """
        Get comprehensive learning statistics for a user

        Args:
            user_id: The user's ID

        Returns:
            Dictionary with detailed learning statistics
        """
        progress = LearningProgress.get_by_user(user_id)
        sessions = LearningSession.get_user_sessions(user_id, days=30)

        if not progress:
            return self._empty_stats()

        # Calculate total learning time from sessions
        total_time = sum(s.get('duration', 0) for s in sessions if s.get('duration'))

        # Calculate average session length
        completed_sessions = [s for s in sessions if s.get('duration')]
        avg_session = (
            sum(s['duration'] for s in completed_sessions) / len(completed_sessions)
            if completed_sessions else 0
        )

        # Calculate videos per skill category
        videos_by_category = self._categorize_videos(progress['completed_videos'])

        # Calculate learning velocity (videos per week)
        weeks_active = max(1, len(sessions) / 7) if sessions else 1
        velocity = len(progress['completed_videos']) / weeks_active

        # Get streak info
        streak = progress.get('learning_streak', 0)
        streak_status = self._get_streak_status(streak)

        return {
            'totalVideosCompleted': len(progress['completed_videos']),
            'totalQuizzesCompleted': len(progress['completed_quizzes']),
            'masteredSkills': len(progress['mastered_skills']),
            'masteredSkillsList': progress['mastered_skills'],
            'learningStreak': streak,
            'streakStatus': streak_status,
            'totalLearningTime': total_time,
            'totalLearningTimeFormatted': self._format_time(total_time),
            'averageSessionLength': round(avg_session),
            'averageSessionFormatted': self._format_time(round(avg_session)),
            'safetyChecksCompleted': progress.get('safety_checks_completed', 0),
            'videosByCategory': videos_by_category,
            'learningVelocity': round(velocity, 1),
            'sessionsThisMonth': len(sessions),
            'skillLevel': self._calculate_skill_level(progress),
        }

    def get_recommendations(self, user_id: int) -> List[Dict[str, Any]]:
        """
        Generate personalized learning recommendations

        Args:
            user_id: The user's ID

        Returns:
            List of recommended next steps
        """
        progress = LearningProgress.get_by_user(user_id)
        recommendations = []

        if not progress:
            # New user - recommend starting the beginner path
            return [{
                'type': 'start',
                'title': 'Welcome! Start Your Learning Journey',
                'description': 'Begin with email basics to build a strong foundation',
                'action': 'Start Email Basics',
                'category': 'email',
                'priority': 1,
            }]

        completed_videos = set(progress['completed_videos'])
        mastered_skills = set(progress['mastered_skills'])

        # Check streak maintenance
        if progress.get('learning_streak', 0) > 0:
            last_learning = progress.get('last_learning_date')
            if last_learning:
                last_date = datetime.strptime(last_learning, '%Y-%m-%d').date()
                if last_date < datetime.now().date():
                    recommendations.append({
                        'type': 'streak',
                        'title': f"Keep Your {progress['learning_streak']}-Day Streak!",
                        'description': 'Complete a lesson today to maintain your streak',
                        'action': 'Continue Learning',
                        'priority': 1,
                    })

        # Find incomplete skill paths
        for skill, description in self.BEGINNER_PATH:
            if skill not in mastered_skills:
                skill_videos = self.SKILL_CONTENT_MAP.get(skill, [])
                completed_in_skill = len([v for v in skill_videos if v in completed_videos])

                if completed_in_skill == 0:
                    recommendations.append({
                        'type': 'new_skill',
                        'title': f'Start Learning: {skill.title()}',
                        'description': description,
                        'action': f'Begin {skill.title()} Lessons',
                        'category': skill,
                        'priority': 2,
                    })
                elif completed_in_skill < len(skill_videos):
                    recommendations.append({
                        'type': 'continue_skill',
                        'title': f'Continue {skill.title()} ({completed_in_skill}/{len(skill_videos)})',
                        'description': f"You're making progress! Complete the remaining lessons.",
                        'action': 'Continue',
                        'category': skill,
                        'priority': 2,
                        'progress': completed_in_skill / len(skill_videos),
                    })

        # Recommend taking a quiz if videos completed but skill not mastered
        for skill in self.SKILL_CONTENT_MAP.keys():
            skill_videos = self.SKILL_CONTENT_MAP[skill]
            if all(v in completed_videos for v in skill_videos) and skill not in mastered_skills:
                recommendations.append({
                    'type': 'quiz',
                    'title': f'Ready for {skill.title()} Quiz!',
                    'description': "You've watched all the videos. Test your knowledge!",
                    'action': 'Take Quiz',
                    'category': skill,
                    'priority': 1,
                })

        # Safety check recommendation if none done recently
        if progress.get('safety_checks_completed', 0) == 0:
            recommendations.append({
                'type': 'safety',
                'title': 'Try the Safety Check Feature',
                'description': 'Learn to identify scams by checking suspicious messages',
                'action': 'Try Safety Check',
                'priority': 3,
            })

        # Sort by priority and limit
        recommendations.sort(key=lambda x: x.get('priority', 99))
        return recommendations[:5]

    def get_learning_insights(self, user_id: int) -> Dict[str, Any]:
        """
        Generate learning insights and patterns

        Args:
            user_id: The user's ID

        Returns:
            Dictionary with learning insights
        """
        sessions = LearningSession.get_user_sessions(user_id, days=30)
        progress = LearningProgress.get_by_user(user_id)

        if not sessions or not progress:
            return {
                'hasData': False,
                'message': 'Start learning to see your insights!',
            }

        # Analyze session patterns
        session_times = []
        session_days = defaultdict(int)

        for session in sessions:
            if session.get('started_at'):
                try:
                    dt = datetime.fromisoformat(session['started_at'].replace('Z', '+00:00'))
                    session_times.append(dt.hour)
                    session_days[dt.strftime('%A')] += 1
                except (ValueError, AttributeError):
                    pass

        # Find preferred learning time
        preferred_time = None
        if session_times:
            avg_hour = sum(session_times) / len(session_times)
            if avg_hour < 12:
                preferred_time = 'morning'
            elif avg_hour < 17:
                preferred_time = 'afternoon'
            else:
                preferred_time = 'evening'

        # Find most active day
        most_active_day = max(session_days.items(), key=lambda x: x[1])[0] if session_days else None

        # Calculate consistency score
        days_with_activity = len(set(
            datetime.fromisoformat(s['started_at'].replace('Z', '+00:00')).date()
            for s in sessions
            if s.get('started_at')
        ))
        consistency_score = min(100, int((days_with_activity / 30) * 100))

        # Generate insights
        insights = []

        if preferred_time:
            insights.append({
                'type': 'pattern',
                'title': f'You learn best in the {preferred_time}',
                'description': f'Most of your sessions happen during {preferred_time} hours',
                'icon': 'clock',
            })

        if most_active_day:
            insights.append({
                'type': 'pattern',
                'title': f'{most_active_day}s are your learning day',
                'description': f"You're most active on {most_active_day}s",
                'icon': 'calendar',
            })

        streak = progress.get('learning_streak', 0)
        if streak >= 7:
            insights.append({
                'type': 'achievement',
                'title': f'Amazing {streak}-day streak!',
                'description': "You're building a great learning habit",
                'icon': 'flame',
            })
        elif streak >= 3:
            insights.append({
                'type': 'achievement',
                'title': 'Streak building!',
                'description': f'{streak} days and counting - keep it up!',
                'icon': 'flame',
            })

        if len(progress.get('mastered_skills', [])) > 0:
            insights.append({
                'type': 'achievement',
                'title': f"{len(progress['mastered_skills'])} skills mastered",
                'description': "You're making excellent progress!",
                'icon': 'trophy',
            })

        return {
            'hasData': True,
            'preferredTime': preferred_time,
            'mostActiveDay': most_active_day,
            'consistencyScore': consistency_score,
            'totalSessions': len(sessions),
            'insights': insights,
        }

    def get_progress_over_time(self, user_id: int, days: int = 30) -> List[Dict[str, Any]]:
        """
        Get progress data points over time for charting

        Args:
            user_id: The user's ID
            days: Number of days to look back

        Returns:
            List of daily progress data points
        """
        conn = get_db_connection()
        cursor = conn.cursor()

        # Get video completions by day
        cursor.execute('''
            SELECT DATE(watched_at) as date, COUNT(*) as count
            FROM video_history
            WHERE user_id = ? AND watched_at >= datetime('now', ?)
            GROUP BY DATE(watched_at)
            ORDER BY date
        ''', (user_id, f'-{days} days'))

        video_data = {row['date']: row['count'] for row in cursor.fetchall()}

        # Get quiz completions by day
        cursor.execute('''
            SELECT DATE(completed_at) as date, COUNT(*) as count
            FROM quiz_results
            WHERE user_id = ? AND completed_at >= datetime('now', ?)
            GROUP BY DATE(completed_at)
            ORDER BY date
        ''', (user_id, f'-{days} days'))

        quiz_data = {row['date']: row['count'] for row in cursor.fetchall()}

        conn.close()

        # Build daily data points
        data_points = []
        current_date = datetime.now().date()

        for i in range(days, -1, -1):
            date = (current_date - timedelta(days=i)).isoformat()
            data_points.append({
                'date': date,
                'videos': video_data.get(date, 0),
                'quizzes': quiz_data.get(date, 0),
            })

        return data_points

    def _categorize_videos(self, completed_videos: List[str]) -> Dict[str, int]:
        """Categorize completed videos by skill area"""
        categories = defaultdict(int)

        for video_id in completed_videos:
            for category, videos in self.SKILL_CONTENT_MAP.items():
                if video_id in videos:
                    categories[category] += 1
                    break
            else:
                categories['other'] += 1

        return dict(categories)

    def _get_streak_status(self, streak: int) -> str:
        """Get a friendly status message for the streak"""
        if streak == 0:
            return "Start your streak today!"
        elif streak == 1:
            return "Great start! Keep it going!"
        elif streak < 7:
            return f"{streak} days strong!"
        elif streak < 30:
            return f"Impressive {streak}-day streak!"
        else:
            return f"Amazing! {streak} days of learning!"

    def _calculate_skill_level(self, progress: Dict[str, Any]) -> str:
        """Calculate user's overall skill level"""
        videos = len(progress.get('completed_videos', []))
        quizzes = len(progress.get('completed_quizzes', []))
        skills = len(progress.get('mastered_skills', []))

        score = videos * 1 + quizzes * 2 + skills * 5

        if score >= 50:
            return 'advanced'
        elif score >= 25:
            return 'intermediate'
        elif score >= 10:
            return 'beginner'
        else:
            return 'newcomer'

    def _format_time(self, minutes: int) -> str:
        """Format minutes into a friendly string"""
        if minutes < 60:
            return f"{minutes} min"
        else:
            hours = minutes // 60
            mins = minutes % 60
            if mins == 0:
                return f"{hours} hr"
            return f"{hours} hr {mins} min"

    def _empty_stats(self) -> Dict[str, Any]:
        """Return empty stats for new users"""
        return {
            'totalVideosCompleted': 0,
            'totalQuizzesCompleted': 0,
            'masteredSkills': 0,
            'masteredSkillsList': [],
            'learningStreak': 0,
            'streakStatus': 'Start your streak today!',
            'totalLearningTime': 0,
            'totalLearningTimeFormatted': '0 min',
            'averageSessionLength': 0,
            'averageSessionFormatted': '0 min',
            'safetyChecksCompleted': 0,
            'videosByCategory': {},
            'learningVelocity': 0,
            'sessionsThisMonth': 0,
            'skillLevel': 'newcomer',
        }


# Singleton instance
learning_analytics = LearningAnalytics()
