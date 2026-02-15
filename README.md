# TechBridge Learning Platform

A technology learning platform designed to help users learn digital skills at their own pace, with AI-powered assistance and scam detection.

## Features

- **AI Chat Assistant** - Ask questions about technology topics
- **Video Lessons** - 19 video tutorials covering email, safety, AI, shopping, and more
- **Scam Detector** - Analyze suspicious messages for scam indicators (powered by Python backend)
- **Live Help** - Camera-based assistance for device help
- **Progress Tracking** - Track completed lessons, skills, and learning streaks

## Tech Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS
- **Backend**: Python, Flask, SQLite
- **UI Components**: Radix UI, Lucide Icons

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- Python 3.8+
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/techbridge-learning.git
   cd techbridge-learning
   ```

2. **Install frontend dependencies**
   ```bash
   npm install
   ```

3. **Install backend dependencies**
   ```bash
   cd backend
   pip install flask flask-cors
   cd ..
   ```

### Running the Application

You need to run both the frontend and backend servers:

**Terminal 1 - Start the backend:**
```bash
cd backend
python app.py
```
The API will be available at `http://localhost:5000`

**Terminal 2 - Start the frontend:**
```bash
npm run dev
```
The app will be available at `http://localhost:5173`

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Health check |
| `/api/users` | POST | Create/get user |
| `/api/progress/:id` | GET | Get user progress |
| `/api/scam/analyze` | POST | Analyze text for scams |
| `/api/content/videos` | GET | Get video lessons |
| `/api/content/quizzes` | GET | Get quizzes |

## Project Structure

```
techbridge-learning/
├── src/                    # Frontend source code
│   ├── app/
│   │   ├── components/     # React components
│   │   ├── data/          # Content data (videos, quizzes)
│   │   ├── services/      # API client
│   │   └── store/         # State management
│   └── styles/            # CSS files
├── backend/               # Python backend
│   ├── app.py            # Flask API server
│   ├── models.py         # Database models
│   ├── scam_detector.py  # Scam detection logic
│   └── analytics.py      # Learning analytics
├── package.json
└── README.md
```

## License

MIT
