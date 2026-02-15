"""
Database models for TechBridge Learning Platform
Uses SQLite for free, serverless data persistence
"""

import sqlite3
from datetime import datetime, timedelta
from typing import Optional, List, Dict, Any
import json
import os

# Database file path
DB_PATH = os.path.join(os.path.dirname(__file__), 'techbridge.db')


def get_db_connection():
    """Create a database connection with row factory for dict-like access"""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Initialize the database with all required tables"""
    conn = get_db_connection()
    cursor = conn.cursor()

    # Users table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            last_active TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            skill_level TEXT DEFAULT 'beginner'
        )
    ''')

    # Learning progress table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS learning_progress (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            completed_videos TEXT DEFAULT '[]',
            completed_quizzes TEXT DEFAULT '[]',
            mastered_skills TEXT DEFAULT '[]',
            learning_streak INTEGER DEFAULT 0,
            last_learning_date DATE,
            total_learning_time INTEGER DEFAULT 0,
            safety_checks_completed INTEGER DEFAULT 0,
            FOREIGN KEY (user_id) REFERENCES users (id)
        )
    ''')

    # Quiz results table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS quiz_results (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            quiz_id TEXT NOT NULL,
            score INTEGER NOT NULL,
            total_questions INTEGER NOT NULL,
            completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            time_taken INTEGER,
            FOREIGN KEY (user_id) REFERENCES users (id)
        )
    ''')

    # Video watch history
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS video_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            video_id TEXT NOT NULL,
            watched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            watch_duration INTEGER DEFAULT 0,
            completed BOOLEAN DEFAULT FALSE,
            FOREIGN KEY (user_id) REFERENCES users (id)
        )
    ''')

    # Scam check history
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS scam_checks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            content TEXT NOT NULL,
            is_scam BOOLEAN NOT NULL,
            risk_score FLOAT NOT NULL,
            concerns TEXT,
            checked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id)
        )
    ''')

    # Learning sessions for analytics
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS learning_sessions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            ended_at TIMESTAMP,
            duration INTEGER DEFAULT 0,
            activities TEXT DEFAULT '[]',
            FOREIGN KEY (user_id) REFERENCES users (id)
        )
    ''')

    conn.commit()
    conn.close()


class User:
    """User model for managing user data"""

    @staticmethod
    def create(name: str) -> int:
        """Create a new user and return their ID"""
        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute(
            'INSERT INTO users (name) VALUES (?)',
            (name,)
        )
        user_id = cursor.lastrowid

        # Create initial learning progress record
        cursor.execute(
            'INSERT INTO learning_progress (user_id) VALUES (?)',
            (user_id,)
        )

        conn.commit()
        conn.close()
        return user_id

    @staticmethod
    def get_by_id(user_id: int) -> Optional[Dict[str, Any]]:
        """Get user by ID"""
        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute('SELECT * FROM users WHERE id = ?', (user_id,))
        row = cursor.fetchone()
        conn.close()

        if row:
            return dict(row)
        return None

    @staticmethod
    def get_by_name(name: str) -> Optional[Dict[str, Any]]:
        """Get user by name (case-insensitive)"""
        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute(
            'SELECT * FROM users WHERE LOWER(name) = LOWER(?)',
            (name,)
        )
        row = cursor.fetchone()
        conn.close()

        if row:
            return dict(row)
        return None

    @staticmethod
    def update_last_active(user_id: int):
        """Update user's last active timestamp"""
        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute(
            'UPDATE users SET last_active = CURRENT_TIMESTAMP WHERE id = ?',
            (user_id,)
        )

        conn.commit()
        conn.close()

    @staticmethod
    def update_skill_level(user_id: int, level: str):
        """Update user's skill level"""
        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute(
            'UPDATE users SET skill_level = ? WHERE id = ?',
            (level, user_id)
        )

        conn.commit()
        conn.close()


class LearningProgress:
    """Model for tracking user learning progress"""

    @staticmethod
    def get_by_user(user_id: int) -> Optional[Dict[str, Any]]:
        """Get learning progress for a user"""
        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute(
            'SELECT * FROM learning_progress WHERE user_id = ?',
            (user_id,)
        )
        row = cursor.fetchone()
        conn.close()

        if row:
            progress = dict(row)
            # Parse JSON fields
            progress['completed_videos'] = json.loads(progress['completed_videos'])
            progress['completed_quizzes'] = json.loads(progress['completed_quizzes'])
            progress['mastered_skills'] = json.loads(progress['mastered_skills'])
            return progress
        return None

    @staticmethod
    def mark_video_completed(user_id: int, video_id: str) -> Dict[str, Any]:
        """Mark a video as completed and update streak"""
        conn = get_db_connection()
        cursor = conn.cursor()

        # Get current progress
        cursor.execute(
            'SELECT * FROM learning_progress WHERE user_id = ?',
            (user_id,)
        )
        row = cursor.fetchone()

        if row:
            completed_videos = json.loads(row['completed_videos'])
            if video_id not in completed_videos:
                completed_videos.append(video_id)

            # Update streak
            today = datetime.now().date()
            last_learning = row['last_learning_date']
            streak = row['learning_streak']

            if last_learning:
                last_date = datetime.strptime(last_learning, '%Y-%m-%d').date()
                if last_date == today - timedelta(days=1):
                    streak += 1
                elif last_date != today:
                    streak = 1
            else:
                streak = 1

            cursor.execute('''
                UPDATE learning_progress
                SET completed_videos = ?, learning_streak = ?, last_learning_date = ?
                WHERE user_id = ?
            ''', (json.dumps(completed_videos), streak, today.isoformat(), user_id))

            # Also record in video history
            cursor.execute('''
                INSERT INTO video_history (user_id, video_id, completed)
                VALUES (?, ?, TRUE)
            ''', (user_id, video_id))

            conn.commit()

        conn.close()
        return LearningProgress.get_by_user(user_id)

    @staticmethod
    def save_quiz_result(user_id: int, quiz_id: str, score: int, total: int) -> Dict[str, Any]:
        """Save a quiz result and update mastered skills if applicable"""
        conn = get_db_connection()
        cursor = conn.cursor()

        # Save quiz result
        cursor.execute('''
            INSERT INTO quiz_results (user_id, quiz_id, score, total_questions)
            VALUES (?, ?, ?, ?)
        ''', (user_id, quiz_id, score, total))

        # Get current progress
        cursor.execute(
            'SELECT * FROM learning_progress WHERE user_id = ?',
            (user_id,)
        )
        row = cursor.fetchone()

        if row:
            completed_quizzes = json.loads(row['completed_quizzes'])
            mastered_skills = json.loads(row['mastered_skills'])

            if quiz_id not in completed_quizzes:
                completed_quizzes.append(quiz_id)

            # If score is 80% or higher, mark skill as mastered
            if score / total >= 0.8:
                skill_id = quiz_id.replace('quiz-', '')
                if skill_id not in mastered_skills:
                    mastered_skills.append(skill_id)

            cursor.execute('''
                UPDATE learning_progress
                SET completed_quizzes = ?, mastered_skills = ?
                WHERE user_id = ?
            ''', (json.dumps(completed_quizzes), json.dumps(mastered_skills), user_id))

        conn.commit()
        conn.close()
        return LearningProgress.get_by_user(user_id)

    @staticmethod
    def increment_safety_checks(user_id: int) -> int:
        """Increment the safety checks counter"""
        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute('''
            UPDATE learning_progress
            SET safety_checks_completed = safety_checks_completed + 1
            WHERE user_id = ?
        ''', (user_id,))

        cursor.execute(
            'SELECT safety_checks_completed FROM learning_progress WHERE user_id = ?',
            (user_id,)
        )
        row = cursor.fetchone()

        conn.commit()
        conn.close()

        return row['safety_checks_completed'] if row else 0

    @staticmethod
    def add_learning_time(user_id: int, minutes: int):
        """Add learning time to user's total"""
        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute('''
            UPDATE learning_progress
            SET total_learning_time = total_learning_time + ?
            WHERE user_id = ?
        ''', (minutes, user_id))

        conn.commit()
        conn.close()


class ScamCheck:
    """Model for storing scam check history"""

    @staticmethod
    def save(user_id: Optional[int], content: str, is_scam: bool,
             risk_score: float, concerns: List[str]) -> int:
        """Save a scam check result"""
        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute('''
            INSERT INTO scam_checks (user_id, content, is_scam, risk_score, concerns)
            VALUES (?, ?, ?, ?, ?)
        ''', (user_id, content, is_scam, risk_score, json.dumps(concerns)))

        check_id = cursor.lastrowid
        conn.commit()
        conn.close()

        return check_id

    @staticmethod
    def get_user_history(user_id: int, limit: int = 10) -> List[Dict[str, Any]]:
        """Get recent scam checks for a user"""
        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute('''
            SELECT * FROM scam_checks
            WHERE user_id = ?
            ORDER BY checked_at DESC
            LIMIT ?
        ''', (user_id, limit))

        rows = cursor.fetchall()
        conn.close()

        return [dict(row) for row in rows]


class LearningSession:
    """Model for tracking learning sessions"""

    @staticmethod
    def start(user_id: int) -> int:
        """Start a new learning session"""
        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute(
            'INSERT INTO learning_sessions (user_id) VALUES (?)',
            (user_id,)
        )

        session_id = cursor.lastrowid
        conn.commit()
        conn.close()

        return session_id

    @staticmethod
    def end(session_id: int):
        """End a learning session and calculate duration"""
        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute('''
            UPDATE learning_sessions
            SET ended_at = CURRENT_TIMESTAMP,
                duration = CAST((JULIANDAY(CURRENT_TIMESTAMP) - JULIANDAY(started_at)) * 24 * 60 AS INTEGER)
            WHERE id = ?
        ''', (session_id,))

        conn.commit()
        conn.close()

    @staticmethod
    def add_activity(session_id: int, activity: str):
        """Add an activity to the current session"""
        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute(
            'SELECT activities FROM learning_sessions WHERE id = ?',
            (session_id,)
        )
        row = cursor.fetchone()

        if row:
            activities = json.loads(row['activities'])
            activities.append({
                'type': activity,
                'timestamp': datetime.now().isoformat()
            })

            cursor.execute(
                'UPDATE learning_sessions SET activities = ? WHERE id = ?',
                (json.dumps(activities), session_id)
            )

        conn.commit()
        conn.close()

    @staticmethod
    def get_user_sessions(user_id: int, days: int = 30) -> List[Dict[str, Any]]:
        """Get user's learning sessions from the last N days"""
        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute('''
            SELECT * FROM learning_sessions
            WHERE user_id = ? AND started_at >= datetime('now', ?)
            ORDER BY started_at DESC
        ''', (user_id, f'-{days} days'))

        rows = cursor.fetchall()
        conn.close()

        return [dict(row) for row in rows]


# Initialize database when module is imported
init_db()
