"""
TechBridge Flask Backend API
Provides endpoints for user progress, scam detection, and learning analytics
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime
import os

from models import (
    User, LearningProgress, ScamCheck, LearningSession,
    init_db
)
from scam_detector import analyze_for_scam, scam_detector
from analytics import learning_analytics

# Initialize Flask app
app = Flask(__name__)

# Enable CORS for all routes (allows frontend to call API)
CORS(app, resources={
    r"/api/*": {
        "origins": ["http://localhost:5173", "http://localhost:3000",
                    "https://graceful-empanada-1ae584.netlify.app"],
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"]
    }
})

# Initialize database
init_db()


# ============================================================================
# Health Check
# ============================================================================

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'TechBridge API',
        'timestamp': datetime.now().isoformat()
    })


# ============================================================================
# User Endpoints
# ============================================================================

@app.route('/api/users', methods=['POST'])
def create_user():
    """
    Create a new user or return existing user

    Request body:
        { "name": "John" }

    Returns:
        User object with progress
    """
    data = request.get_json()
    name = data.get('name', '').strip()

    if not name:
        return jsonify({'error': 'Name is required'}), 400

    # Check if user already exists
    existing_user = User.get_by_name(name)
    if existing_user:
        progress = LearningProgress.get_by_user(existing_user['id'])
        User.update_last_active(existing_user['id'])
        return jsonify({
            'user': existing_user,
            'progress': progress,
            'isNewUser': False
        })

    # Create new user
    user_id = User.create(name)
    user = User.get_by_id(user_id)
    progress = LearningProgress.get_by_user(user_id)

    return jsonify({
        'user': user,
        'progress': progress,
        'isNewUser': True
    }), 201


@app.route('/api/users/<int:user_id>', methods=['GET'])
def get_user(user_id: int):
    """Get user by ID with their progress"""
    user = User.get_by_id(user_id)

    if not user:
        return jsonify({'error': 'User not found'}), 404

    progress = LearningProgress.get_by_user(user_id)
    User.update_last_active(user_id)

    return jsonify({
        'user': user,
        'progress': progress
    })


# ============================================================================
# Progress Endpoints
# ============================================================================

@app.route('/api/progress/<int:user_id>', methods=['GET'])
def get_progress(user_id: int):
    """Get learning progress for a user"""
    progress = LearningProgress.get_by_user(user_id)

    if not progress:
        return jsonify({'error': 'Progress not found'}), 404

    return jsonify(progress)


@app.route('/api/progress/<int:user_id>/video', methods=['POST'])
def mark_video_completed(user_id: int):
    """
    Mark a video as completed

    Request body:
        { "videoId": "email-basics" }
    """
    data = request.get_json()
    video_id = data.get('videoId')

    if not video_id:
        return jsonify({'error': 'videoId is required'}), 400

    progress = LearningProgress.mark_video_completed(user_id, video_id)

    if not progress:
        return jsonify({'error': 'User not found'}), 404

    return jsonify({
        'success': True,
        'progress': progress
    })


@app.route('/api/progress/<int:user_id>/quiz', methods=['POST'])
def save_quiz_result(user_id: int):
    """
    Save a quiz result

    Request body:
        { "quizId": "quiz-email", "score": 4, "total": 5 }
    """
    data = request.get_json()
    quiz_id = data.get('quizId')
    score = data.get('score')
    total = data.get('total')

    if not all([quiz_id, score is not None, total]):
        return jsonify({'error': 'quizId, score, and total are required'}), 400

    progress = LearningProgress.save_quiz_result(user_id, quiz_id, score, total)

    if not progress:
        return jsonify({'error': 'User not found'}), 404

    # Check if skill was mastered
    skill_mastered = None
    if score / total >= 0.8:
        skill_id = quiz_id.replace('quiz-', '')
        if skill_id in progress['mastered_skills']:
            skill_mastered = skill_id

    return jsonify({
        'success': True,
        'progress': progress,
        'passed': score / total >= 0.8,
        'skillMastered': skill_mastered
    })


# ============================================================================
# Scam Detection Endpoints
# ============================================================================

@app.route('/api/scam/analyze', methods=['POST'])
def analyze_scam():
    """
    Analyze content for potential scam indicators

    Request body:
        { "content": "Suspicious message text...", "userId": 1 (optional) }

    Returns:
        Detailed scam analysis result
    """
    data = request.get_json()
    content = data.get('content', '').strip()
    user_id = data.get('userId')

    if not content:
        return jsonify({'error': 'Content is required'}), 400

    # Analyze the content
    result = analyze_for_scam(content)

    # Save to history if user is logged in
    if user_id:
        ScamCheck.save(
            user_id=user_id,
            content=content[:500],  # Limit stored content
            is_scam=result['isLikelyScam'],
            risk_score=result['riskScore'],
            concerns=result['concerns']
        )
        LearningProgress.increment_safety_checks(user_id)

    return jsonify(result)


@app.route('/api/scam/quick-check', methods=['POST'])
def quick_scam_check():
    """
    Get a quick yes/no verdict on potential scam

    Request body:
        { "content": "Suspicious message text..." }

    Returns:
        { "isScam": true/false, "message": "Brief explanation" }
    """
    data = request.get_json()
    content = data.get('content', '').strip()

    if not content:
        return jsonify({'error': 'Content is required'}), 400

    is_scam, message = scam_detector.get_quick_verdict(content)

    return jsonify({
        'isScam': is_scam,
        'message': message
    })


@app.route('/api/scam/history/<int:user_id>', methods=['GET'])
def get_scam_history(user_id: int):
    """Get recent scam checks for a user"""
    limit = request.args.get('limit', 10, type=int)
    history = ScamCheck.get_user_history(user_id, limit)

    return jsonify({
        'history': history,
        'count': len(history)
    })


# ============================================================================
# Analytics Endpoints
# ============================================================================

@app.route('/api/analytics/<int:user_id>/stats', methods=['GET'])
def get_user_stats(user_id: int):
    """Get comprehensive learning statistics for a user"""
    stats = learning_analytics.get_user_stats(user_id)
    return jsonify(stats)


@app.route('/api/analytics/<int:user_id>/recommendations', methods=['GET'])
def get_recommendations(user_id: int):
    """Get personalized learning recommendations"""
    recommendations = learning_analytics.get_recommendations(user_id)
    return jsonify({
        'recommendations': recommendations,
        'count': len(recommendations)
    })


@app.route('/api/analytics/<int:user_id>/insights', methods=['GET'])
def get_insights(user_id: int):
    """Get learning insights and patterns"""
    insights = learning_analytics.get_learning_insights(user_id)
    return jsonify(insights)


@app.route('/api/analytics/<int:user_id>/progress-chart', methods=['GET'])
def get_progress_chart(user_id: int):
    """Get progress data for charting"""
    days = request.args.get('days', 30, type=int)
    data = learning_analytics.get_progress_over_time(user_id, days)
    return jsonify({
        'data': data,
        'days': days
    })


# ============================================================================
# Session Endpoints
# ============================================================================

@app.route('/api/sessions/<int:user_id>/start', methods=['POST'])
def start_session(user_id: int):
    """Start a new learning session"""
    session_id = LearningSession.start(user_id)
    User.update_last_active(user_id)

    return jsonify({
        'sessionId': session_id,
        'startedAt': datetime.now().isoformat()
    })


@app.route('/api/sessions/<int:session_id>/end', methods=['POST'])
def end_session(session_id: int):
    """End a learning session"""
    LearningSession.end(session_id)

    return jsonify({
        'success': True,
        'endedAt': datetime.now().isoformat()
    })


@app.route('/api/sessions/<int:session_id>/activity', methods=['POST'])
def log_activity(session_id: int):
    """
    Log an activity in the current session

    Request body:
        { "activity": "watched_video" }
    """
    data = request.get_json()
    activity = data.get('activity')

    if not activity:
        return jsonify({'error': 'Activity is required'}), 400

    LearningSession.add_activity(session_id, activity)

    return jsonify({'success': True})


# ============================================================================
# Content Endpoints (Quiz/Video data served from backend)
# ============================================================================

# Video lessons data
VIDEO_LESSONS = [
    {
        'id': 'email-basics',
        'title': 'Email Basics: Getting Started',
        'description': 'Learn the fundamentals of using email',
        'duration': '5:30',
        'difficulty': 'beginner',
        'category': 'email',
        'thumbnail': 'https://images.unsplash.com/photo-1596526131083-e8c633c948d2?w=400',
    },
    {
        'id': 'email-attachments',
        'title': 'Sending Photos & Files',
        'description': 'Learn how to attach and send files via email',
        'duration': '4:45',
        'difficulty': 'beginner',
        'category': 'email',
        'thumbnail': 'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=400',
    },
    {
        'id': 'online-safety',
        'title': 'Staying Safe Online',
        'description': 'Essential tips for protecting yourself online',
        'duration': '6:15',
        'difficulty': 'beginner',
        'category': 'safety',
        'thumbnail': 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=400',
    },
    {
        'id': 'password-security',
        'title': 'Creating Strong Passwords',
        'description': 'Learn how to create and manage secure passwords',
        'duration': '5:00',
        'difficulty': 'beginner',
        'category': 'safety',
        'thumbnail': 'https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=400',
    },
    {
        'id': 'scam-awareness',
        'title': 'Recognizing Scams',
        'description': 'How to identify and avoid common online scams',
        'duration': '7:30',
        'difficulty': 'beginner',
        'category': 'safety',
        'thumbnail': 'https://images.unsplash.com/photo-1633265486064-086b219458ec?w=400',
    },
    {
        'id': 'ai-basics',
        'title': 'What is AI?',
        'description': 'Understanding artificial intelligence in simple terms',
        'duration': '6:00',
        'difficulty': 'beginner',
        'category': 'ai',
        'thumbnail': 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400',
    },
    {
        'id': 'smart-assistants',
        'title': 'Using Alexa & Siri',
        'description': 'Getting started with voice assistants',
        'duration': '5:45',
        'difficulty': 'beginner',
        'category': 'ai',
        'thumbnail': 'https://images.unsplash.com/photo-1543512214-318c7553f230?w=400',
    },
    {
        'id': 'online-shopping',
        'title': 'Shopping Online Safely',
        'description': 'How to shop online with confidence',
        'duration': '6:30',
        'difficulty': 'beginner',
        'category': 'shopping',
        'thumbnail': 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400',
    },
]

# Quiz data
QUIZZES = [
    {
        'id': 'quiz-email',
        'skillId': 'email',
        'title': 'Email Basics Quiz',
        'questions': [
            {
                'question': 'What does the @ symbol in an email address represent?',
                'options': ['The location/domain', 'The sender\'s name', 'The subject line', 'The password'],
                'correctAnswer': 0
            },
            {
                'question': 'What is an email attachment?',
                'options': ['A file sent with an email', 'The email subject', 'The recipient\'s address', 'A spam filter'],
                'correctAnswer': 0
            },
            {
                'question': 'What should you do before opening an attachment from someone you don\'t know?',
                'options': ['Open it immediately', 'Delete it without looking', 'Verify the sender first', 'Forward it to friends'],
                'correctAnswer': 2
            },
            {
                'question': 'What does CC mean in email?',
                'options': ['Carbon Copy - sends a copy to others', 'Cancel Communication', 'Create Contact', 'Check Connection'],
                'correctAnswer': 0
            },
            {
                'question': 'What is the safest way to handle a suspicious email?',
                'options': ['Click all links to investigate', 'Reply asking for more info', 'Delete it or mark as spam', 'Forward it to everyone'],
                'correctAnswer': 2
            }
        ]
    },
    {
        'id': 'quiz-safety',
        'skillId': 'safety',
        'title': 'Online Safety Quiz',
        'questions': [
            {
                'question': 'What makes a strong password?',
                'options': ['Your birthday', 'Mix of letters, numbers, and symbols', 'Your pet\'s name', 'The word "password"'],
                'correctAnswer': 1
            },
            {
                'question': 'What is phishing?',
                'options': ['A type of computer virus', 'Fake messages trying to steal your info', 'A way to speed up your computer', 'A social media feature'],
                'correctAnswer': 1
            },
            {
                'question': 'What should you never share online?',
                'options': ['Your favorite color', 'Social Security number', 'Your hobbies', 'A recipe'],
                'correctAnswer': 1
            },
            {
                'question': 'A website is secure when the address starts with:',
                'options': ['http://', 'https://', 'www.', 'ftp://'],
                'correctAnswer': 1
            },
            {
                'question': 'If someone calls claiming to be from your bank asking for your PIN, you should:',
                'options': ['Give it to them immediately', 'Ask them to verify your info first', 'Hang up and call your bank directly', 'Give them your password too'],
                'correctAnswer': 2
            }
        ]
    },
    {
        'id': 'quiz-ai',
        'skillId': 'ai',
        'title': 'AI & Technology Quiz',
        'questions': [
            {
                'question': 'What does AI stand for?',
                'options': ['Automatic Internet', 'Artificial Intelligence', 'Advanced Information', 'Active Interaction'],
                'correctAnswer': 1
            },
            {
                'question': 'Which of these is a voice assistant?',
                'options': ['Microsoft Word', 'Amazon Alexa', 'Gmail', 'Facebook'],
                'correctAnswer': 1
            },
            {
                'question': 'What can you ask a smart assistant to do?',
                'options': ['Set reminders', 'Play music', 'Check the weather', 'All of the above'],
                'correctAnswer': 3
            },
            {
                'question': 'AI learns by:',
                'options': ['Magic', 'Analyzing patterns in data', 'Reading minds', 'Random guessing'],
                'correctAnswer': 1
            },
            {
                'question': 'Is it safe to share personal information with AI assistants?',
                'options': ['Yes, always', 'No, never', 'Be cautious about what you share', 'Only share passwords'],
                'correctAnswer': 2
            }
        ]
    }
]


@app.route('/api/content/videos', methods=['GET'])
def get_videos():
    """Get all video lessons"""
    category = request.args.get('category')

    videos = VIDEO_LESSONS
    if category:
        videos = [v for v in videos if v['category'] == category]

    return jsonify({
        'videos': videos,
        'count': len(videos)
    })


@app.route('/api/content/videos/<video_id>', methods=['GET'])
def get_video(video_id: str):
    """Get a specific video by ID"""
    video = next((v for v in VIDEO_LESSONS if v['id'] == video_id), None)

    if not video:
        return jsonify({'error': 'Video not found'}), 404

    return jsonify(video)


@app.route('/api/content/quizzes', methods=['GET'])
def get_quizzes():
    """Get all quizzes"""
    skill_id = request.args.get('skillId')

    quizzes = QUIZZES
    if skill_id:
        quizzes = [q for q in quizzes if q['skillId'] == skill_id]

    return jsonify({
        'quizzes': quizzes,
        'count': len(quizzes)
    })


@app.route('/api/content/quizzes/<quiz_id>', methods=['GET'])
def get_quiz(quiz_id: str):
    """Get a specific quiz by ID"""
    quiz = next((q for q in QUIZZES if q['id'] == quiz_id), None)

    if not quiz:
        return jsonify({'error': 'Quiz not found'}), 404

    return jsonify(quiz)


# ============================================================================
# Error Handlers
# ============================================================================

@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Not found'}), 404


@app.errorhandler(500)
def server_error(error):
    return jsonify({'error': 'Internal server error'}), 500


# ============================================================================
# Run the app
# ============================================================================

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    debug = os.environ.get('FLASK_DEBUG', 'true').lower() == 'true'

    print(f"""
    ╔══════════════════════════════════════════════════════════╗
    ║         TechBridge API Server                            ║
    ╠══════════════════════════════════════════════════════════╣
    ║  Running on: http://localhost:{port}                       ║
    ║  Debug mode: {debug}                                       ║
    ║                                                          ║
    ║  Endpoints:                                              ║
    ║    GET  /api/health           - Health check             ║
    ║    POST /api/users            - Create/get user          ║
    ║    GET  /api/progress/:id     - Get user progress        ║
    ║    POST /api/scam/analyze     - Analyze for scams        ║
    ║    GET  /api/analytics/:id    - Get learning stats       ║
    ║    GET  /api/content/videos   - Get video lessons        ║
    ║    GET  /api/content/quizzes  - Get quizzes              ║
    ╚══════════════════════════════════════════════════════════╝
    """)

    app.run(host='0.0.0.0', port=port, debug=debug)
