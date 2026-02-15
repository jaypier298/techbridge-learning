# TechBridge Python Backend

A Flask-based backend API for the TechBridge learning platform, providing user progress tracking, scam detection, and learning analytics.

## Features

### 1. User Progress API
- Create and manage users
- Track completed videos and quizzes
- Maintain learning streaks
- Persist progress in SQLite database

### 2. Enhanced Scam Detection
- Pattern-based analysis using regex
- Multiple detection categories:
  - Urgency tactics
  - Threats and fear
  - Financial red flags
  - Impersonation attempts
  - Suspicious links
  - Phishing indicators
  - Known scam phrases
- Risk scoring and level assessment
- Personalized safety tips

### 3. Learning Analytics
- Comprehensive user statistics
- Learning pattern insights
- Personalized recommendations
- Progress tracking over time
- Session duration tracking

### 4. Content API
- Video lessons catalog
- Quiz questions and answers
- Category-based filtering

## Installation

```bash
cd backend

# Create virtual environment (optional but recommended)
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

## Running the Server

```bash
# Option 1: Direct run
python app.py

# Option 2: Use the run script
./run.sh
```

The server will start at `http://localhost:5000`

## API Endpoints

### Health Check
```
GET /api/health
```

### Users
```
POST /api/users              - Create/get user
GET  /api/users/<id>         - Get user by ID
```

### Progress
```
GET  /api/progress/<user_id>           - Get learning progress
POST /api/progress/<user_id>/video     - Mark video completed
POST /api/progress/<user_id>/quiz      - Save quiz result
```

### Scam Detection
```
POST /api/scam/analyze       - Full scam analysis
POST /api/scam/quick-check   - Quick yes/no verdict
GET  /api/scam/history/<id>  - User's check history
```

### Analytics
```
GET /api/analytics/<id>/stats           - User statistics
GET /api/analytics/<id>/recommendations - Personalized recommendations
GET /api/analytics/<id>/insights        - Learning patterns
GET /api/analytics/<id>/progress-chart  - Progress data for charts
```

### Content
```
GET /api/content/videos              - List all videos
GET /api/content/videos/<id>         - Get specific video
GET /api/content/quizzes             - List all quizzes
GET /api/content/quizzes/<id>        - Get specific quiz
```

## Example Usage

### Create a User
```bash
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name": "John"}'
```

### Analyze for Scams
```bash
curl -X POST http://localhost:5000/api/scam/analyze \
  -H "Content-Type: application/json" \
  -d '{"content": "URGENT: Your account will be suspended! Click here now!"}'
```

### Get User Stats
```bash
curl http://localhost:5000/api/analytics/1/stats
```

## Database

Uses SQLite for simplicity (no setup required). The database file `techbridge.db` is created automatically in the backend directory.

### Tables
- `users` - User accounts
- `learning_progress` - Progress tracking
- `quiz_results` - Quiz attempt history
- `video_history` - Video watch history
- `scam_checks` - Scam analysis history
- `learning_sessions` - Session tracking

## File Structure

```
backend/
├── app.py              # Flask application & API routes
├── models.py           # Database models (SQLite)
├── scam_detector.py    # Scam detection engine
├── analytics.py        # Learning analytics
├── requirements.txt    # Python dependencies
├── run.sh              # Startup script
└── README.md           # This file
```

## Integration with Frontend

The React frontend automatically detects if the Python backend is running and uses it when available. If the backend is not running, the app falls back to localStorage for data persistence.

To enable full backend integration:
1. Start the Python backend: `python app.py`
2. The frontend will detect it automatically via `/api/health`
3. User progress, scam detection, and analytics will use the Python API

## Requirements

- Python 3.8+
- Flask 3.0+
- Flask-CORS 4.0+
