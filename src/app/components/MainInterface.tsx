import { useState, useEffect, useCallback } from 'react';
import {
  Send, Sparkles, Shield, BookOpen, Mail, ShoppingBag, MessageSquare,
  Award, ChevronRight, CheckCircle, Clock, AlertTriangle, Mic, MicOff,
  Volume2, Activity, Menu, ChevronLeft, Play, Video, User, Trophy,
  Flame, Brain, Wifi, Briefcase, Users, X, Camera, Phone, PhoneCall,
  HelpCircle, Eye, Hand
} from 'lucide-react';
import { SunIcon } from '@/app/components/SunIcon';
import logo from 'figma:asset/8aaa5d48ece475afdbef1d79ce21e74fa0276653.png';

// Import learning store and content
import {
  loadProgress, saveProgress, markVideoCompleted, saveQuizResult,
  incrementSafetyChecks, setUserName, LearningProgress,
  analyzeScamWithAPI, checkAPIAvailability
} from '@/app/store/learningStore';
import {
  videoLessons, quizzes, skills, analyzeForScam, aiResponses
} from '@/app/data/content';

interface Message {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  isTyping?: boolean;
}

// Layout constants - all even pixel values for consistency
const LAYOUT = {
  // Content widths (wider for desktop)
  maxContentWidth: 'max-w-[1400px]',
  narrowContentWidth: 'max-w-[800px]',
  // Page padding (48px desktop, 16px mobile)
  pagePadding: 'px-6 lg:px-12',
  // Sidebar (280px expanded, 72px collapsed)
  sidebarExpanded: 'w-[280px]',
  sidebarCollapsed: 'w-[72px]',
  // Header height
  headerHeight: 'h-20',
};

export function MainInterface() {
  // User progress state
  const [progress, setProgress] = useState<LearningProgress>(() => loadProgress());
  const [showNamePrompt, setShowNamePrompt] = useState(!progress.userName);
  const [nameInput, setNameInput] = useState('');

  // UI state
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [activeSection, setActiveSection] = useState<'chat' | 'skills' | 'activity' | 'scam' | 'videos' | 'health' | 'livehelp'>('chat');
  const [isListening, setIsListening] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(true);
  const [showWelcomeScreen, setShowWelcomeScreen] = useState(true);

  // Video & Quiz state
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);
  const [currentQuiz, setCurrentQuiz] = useState(quizzes[0]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [showQuizResults, setShowQuizResults] = useState(false);

  // Scam checker state
  const [scamInput, setScamInput] = useState('');
  const [scamResult, setScamResult] = useState<ReturnType<typeof analyzeForScam> | null>(null);

  // Live Help video call state
  const [isVideoCallActive, setIsVideoCallActive] = useState(false);
  const [videoStream, setVideoStream] = useState<MediaStream | null>(null);
  const [liveHelpMessages, setLiveHelpMessages] = useState<Array<{id: string; type: 'user' | 'ai'; content: string}>>([]);

  // Initialize on mount
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);

    // Check if Python backend API is available
    checkAPIAvailability();

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Generate initial welcome message based on progress
  const getWelcomeMessage = useCallback(() => {
    const name = progress.userName || 'there';
    const timeOfDay = new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening';

    if (progress.completedVideos.length === 0) {
      return `Good ${timeOfDay}, ${name}! I'm your TechBridge learning assistant. I'm here to help you learn about technology at your own pace.\n\nWhat would you like to learn about today? You can ask me about:\n- Email and communication\n- Staying safe online\n- AI and technology\n- Online shopping\n- Social media`;
    } else {
      const streak = progress.learningStreak;
      const streakMsg = streak > 1 ? `You're on a ${streak}-day learning streak!` : '';
      return `Welcome back, ${name}! ${streakMsg}\n\nYou've completed ${progress.completedVideos.length} lessons and mastered ${progress.masteredSkills.length} skills. Great progress!\n\nWhat would you like to learn next?`;
    }
  }, [progress]);

  // Handle name submission (now async for API integration)
  const handleNameSubmit = async () => {
    if (nameInput.trim()) {
      const updatedProgress = await setUserName(nameInput.trim());
      setProgress(updatedProgress);
      setShowNamePrompt(false);
      setMessages([{
        id: Date.now().toString(),
        type: 'assistant',
        content: `Nice to meet you, ${nameInput.trim()}! I'm your TechBridge AI assistant, and I'm here to help you learn technology at your own pace.\n\n**Here's what we can do together:**\n- Answer your technology questions\n- Watch video lessons step-by-step\n- Practice with quizzes\n- Check suspicious emails for scams\n\nWhat would you like to start with?`
      }]);
    }
  };

  // Smart AI response generation
  const generateResponse = (userInput: string): string => {
    const lowerInput = userInput.toLowerCase();

    // Check for topic-specific responses
    if (lowerInput.includes('email') || lowerInput.includes('mail')) {
      return aiResponses['email'];
    }
    if (lowerInput.includes('ai') || lowerInput.includes('artificial') || lowerInput.includes('chatgpt') || lowerInput.includes('alexa') || lowerInput.includes('siri')) {
      return aiResponses['ai'];
    }
    if (lowerInput.includes('scam') || lowerInput.includes('phishing') || lowerInput.includes('suspicious') || lowerInput.includes('fraud')) {
      return aiResponses['scam'];
    }
    if (lowerInput.includes('shop') || lowerInput.includes('buy') || lowerInput.includes('amazon') || lowerInput.includes('online store')) {
      return aiResponses['shopping'];
    }
    if (lowerInput.includes('password') || lowerInput.includes('secure') || lowerInput.includes('login')) {
      return aiResponses['password'];
    }

    // Default helpful response
    return `That's a great question! Let me help you with that.\n\nBased on what you're asking, here are some thoughts:\n\n1. **Take it step by step** - Technology is easier when broken down into small parts\n2. **Practice makes perfect** - Try things out in a safe environment\n3. **Ask questions** - There are no silly questions!\n\nWould you like me to:\n- Explain this in more detail?\n- Show you a video lesson on this topic?\n- Walk through it step by step?\n\nJust let me know what works best for you!`;
  };

  // Handle sending messages
  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: input
    };

    // Add typing indicator
    const typingMessage: Message = {
      id: (Date.now() + 1).toString(),
      type: 'assistant',
      content: '',
      isTyping: true
    };

    setMessages(prev => [...prev, userMessage, typingMessage]);
    setInput('');

    // Simulate AI thinking time
    setTimeout(() => {
      const response = generateResponse(input);
      setMessages(prev =>
        prev.map(msg =>
          msg.isTyping
            ? { ...msg, content: response, isTyping: false }
            : msg
        )
      );
    }, 1000);
  };

  // Handle scam check (now uses Python API when available)
  const handleScamCheck = async () => {
    if (!scamInput.trim()) return;

    // Try Python API first (more powerful analysis)
    const apiResult = await analyzeScamWithAPI(scamInput);

    if (apiResult) {
      // Use API result
      setScamResult({
        isLikelyScam: apiResult.isLikelyScam,
        concerns: apiResult.concerns,
        safetyTips: apiResult.safetyTips,
        riskScore: apiResult.riskScore,
        riskLevel: apiResult.riskLevel,
        explanation: apiResult.explanation,
      });
    } else {
      // Fall back to local analysis
      const result = analyzeForScam(scamInput);
      setScamResult(result);
      incrementSafetyChecks();
    }

    setProgress(loadProgress());
  };

  // Handle video completion
  const handleVideoComplete = (videoId: string) => {
    const updatedProgress = markVideoCompleted(videoId);
    setProgress(updatedProgress);
  };

  // Handle quiz answer
  const handleAnswerSelect = (index: number) => {
    setSelectedAnswer(index);
  };

  const handleNextQuestion = () => {
    if (selectedAnswer === null) return;

    if (selectedAnswer === currentQuiz.questions[currentQuestionIndex].correctAnswer) {
      setQuizScore(prev => prev + 1);
    }

    if (currentQuestionIndex < currentQuiz.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswer(null);
    } else {
      // Quiz complete
      const updatedProgress = saveQuizResult(currentQuiz.id, quizScore + (selectedAnswer === currentQuiz.questions[currentQuestionIndex].correctAnswer ? 1 : 0), currentQuiz.questions.length);
      setProgress(updatedProgress);
      setShowQuizResults(true);
    }
  };

  const handleRestartQuiz = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setQuizScore(0);
    setShowQuizResults(false);
    setShowQuiz(false);
  };

  // Voice toggle (simulated)
  const toggleVoice = () => {
    setIsListening(!isListening);
    if (!isListening) {
      setTimeout(() => {
        setInput('How do I stay safe from email scams?');
        setIsListening(false);
      }, 2000);
    }
  };

  // Live Help video call functions
  const startVideoCall = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }, // Use back camera to show objects
        audio: true
      });
      setVideoStream(stream);
      setIsVideoCallActive(true);
      setLiveHelpMessages([{
        id: Date.now().toString(),
        type: 'ai',
        content: "Hello! I can see your camera is now active. Point your camera at whatever you need help with - like your TV remote, TV screen, or any device. I'll guide you step by step. What would you like help with today?"
      }]);
    } catch {
      // If back camera fails, try front camera
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true
        });
        setVideoStream(stream);
        setIsVideoCallActive(true);
        setLiveHelpMessages([{
          id: Date.now().toString(),
          type: 'ai',
          content: "Hello! I can see your camera is now active. Point your camera at whatever you need help with - like your TV remote, TV screen, or any device. I'll guide you step by step. What would you like help with today?"
        }]);
      } catch {
        alert('Could not access camera. Please make sure you have given permission to use your camera.');
      }
    }
  };

  const endVideoCall = () => {
    if (videoStream) {
      videoStream.getTracks().forEach(track => track.stop());
      setVideoStream(null);
    }
    setIsVideoCallActive(false);
    setLiveHelpMessages([]);
  };

  const sendLiveHelpMessage = (message: string) => {
    if (!message.trim()) return;

    setLiveHelpMessages(prev => [...prev, {
      id: Date.now().toString(),
      type: 'user',
      content: message
    }]);

    // Simulated AI responses based on common requests
    setTimeout(() => {
      let response = '';
      const lowerMessage = message.toLowerCase();

      if (lowerMessage.includes('remote') || lowerMessage.includes('tv')) {
        response = "I can see your TV remote! Here's what to do:\n\n**Step 1:** Find the power button - it's usually red or has a circle with a line through it at the top.\n\n**Step 2:** Press it once firmly.\n\n**Step 3:** Wait a few seconds for your TV to turn on.\n\nIs the TV turning on? Let me know if you need help with anything else!";
      } else if (lowerMessage.includes('phone') || lowerMessage.includes('call')) {
        response = "I can help you with your phone! Show me your phone screen and tell me what you're trying to do. Are you trying to:\n\n• Make a phone call?\n• Send a text message?\n• Open an app?\n\nJust point your camera at your phone and I'll guide you!";
      } else if (lowerMessage.includes('computer') || lowerMessage.includes('laptop')) {
        response = "I can see your computer! What would you like help with?\n\n• Turning it on or off?\n• Opening a program?\n• Using the internet?\n• Checking email?\n\nTell me what you need, and I'll walk you through it step by step!";
      } else if (lowerMessage.includes('help') || lowerMessage.includes('what')) {
        response = "I'm here to help! Just point your camera at any device or screen you need help with. I can assist with:\n\n• TV and remote controls\n• Phones and tablets\n• Computers and laptops\n• Any buttons or screens you're unsure about\n\nShow me what you're looking at!";
      } else {
        response = "I can see that! Let me help you. Can you tell me more about what you're trying to do? Or point your camera directly at the buttons or screen you need help with, and I'll guide you through it step by step.";
      }

      setLiveHelpMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: response
      }]);
    }, 1500);
  };

  // Start tutorial/get started
  const handleStartTutorial = () => {
    setShowWelcomeScreen(false);
    setMessages([{
      id: Date.now().toString(),
      type: 'assistant',
      content: getWelcomeMessage()
    }]);
    setActiveSection('chat');
  };

  // Quick topic selection
  const handleQuickStart = (topic: string) => {
    setShowWelcomeScreen(false);
    if (topic === 'videos') {
      setActiveSection('videos');
    } else if (topic === 'safety') {
      setActiveSection('scam');
    } else if (topic === 'skills') {
      setActiveSection('skills');
    } else if (topic === 'livehelp') {
      setActiveSection('livehelp');
      return; // Don't set messages for live help
    } else {
      setActiveSection('chat');
    }
    setMessages([{
      id: Date.now().toString(),
      type: 'assistant',
      content: getWelcomeMessage()
    }]);
  };

  // User profile data
  const userName = progress.userName || 'Friend';

  // Render name prompt
  if (showNamePrompt && showWelcomeScreen) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 px-6">
        <div className="bg-white rounded-2xl p-12 border border-gray-200 w-full max-w-[700px] animate-fade-in">
          <div className="text-center mb-12">
            <img src={logo} alt="TechBridge" className="h-16 mx-auto mb-8" />
            <h1 className="text-3xl font-semibold text-gray-900 mb-3">Welcome to TechBridge</h1>
            <p className="text-lg text-gray-500">Your personal technology learning assistant</p>
          </div>

          <div className="mb-8">
            <label className="block text-base font-medium text-gray-700 mb-3">
              What should I call you?
            </label>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleNameSubmit()}
              placeholder="Enter your name"
              className="w-full px-5 py-4 text-lg border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
              autoFocus
            />
          </div>

          <button
            onClick={handleNameSubmit}
            disabled={!nameInput.trim()}
            className="w-full py-4 bg-teal-600 hover:bg-teal-700 disabled:bg-gray-200 disabled:text-gray-400 text-white text-lg font-semibold rounded-xl transition-all active:scale-[0.98]"
          >
            Get Started
          </button>

          <p className="text-center text-sm text-gray-400 mt-8">
            Your progress will be saved automatically
          </p>
        </div>
      </div>
    );
  }

  // Mobile Layout
  if (isMobile) {
    if (showWelcomeScreen) {
      return (
        <div className="flex flex-col min-h-screen bg-stone-50">
          <div className="flex-1 overflow-y-auto px-6 py-8">
            <div className="max-w-md mx-auto space-y-6">
              {/* Logo and Welcome */}
              <div className="text-center mb-8">
                <img src={logo} alt="TechBridge" className="h-20 mx-auto mb-4" />
                <p className="text-lg text-gray-700">Hi {userName}!</p>
                <p className="text-base text-gray-600 mt-2">Your friendly guide to learning technology</p>
              </div>

              {/* Progress Card */}
              {progress.completedVideos.length > 0 && (
                <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-5 text-white">
                  <div className="flex items-center gap-3 mb-3">
                    <Trophy className="w-6 h-6" />
                    <span className="font-semibold">Your Progress</span>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <p className="text-2xl font-bold">{progress.completedVideos.length}</p>
                      <p className="text-xs opacity-90">Lessons</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{progress.masteredSkills.length}</p>
                      <p className="text-xs opacity-90">Skills</p>
                    </div>
                    <div className="flex flex-col items-center">
                      <div className="flex items-center gap-1">
                        <Flame className="w-5 h-5 text-orange-300" />
                        <p className="text-2xl font-bold">{progress.learningStreak}</p>
                      </div>
                      <p className="text-xs opacity-90">Day Streak</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Feature Cards */}
              <div className="bg-white rounded-xl p-6 border border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">What You Can Do</h2>
                <div className="space-y-4">
                  <div className="flex gap-4">
                    <div className="w-12 h-12 bg-teal-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <MessageSquare className="w-6 h-6 text-teal-700" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Ask Questions</h3>
                      <p className="text-sm text-gray-600">Chat with AI anytime</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Video className="w-6 h-6 text-indigo-700" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Watch & Learn</h3>
                      <p className="text-sm text-gray-600">Easy video lessons</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Shield className="w-6 h-6 text-blue-700" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Stay Safe</h3>
                      <p className="text-sm text-gray-600">Check for scams</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                <button
                  onClick={handleStartTutorial}
                  className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-teal-600 hover:bg-teal-700 text-white rounded-xl active:scale-98 transition-all"
                >
                  <Play className="w-5 h-5" />
                  <span className="text-base font-semibold">Start Learning</span>
                </button>
                <button
                  onClick={() => handleQuickStart('videos')}
                  className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-white hover:bg-gray-50 text-gray-900 rounded-xl border border-gray-200 transition-colors"
                >
                  <Video className="w-5 h-5 text-indigo-600" />
                  <span className="font-medium">Watch Videos</span>
                </button>
                <button
                  onClick={() => handleQuickStart('safety')}
                  className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-white hover:bg-gray-50 text-gray-900 rounded-xl border border-gray-200 transition-colors"
                >
                  <Shield className="w-5 h-5 text-blue-600" />
                  <span className="font-medium">Safety Check</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Mobile main interface
    return (
      <div className="flex flex-col min-h-screen bg-stone-50">
        {/* Mobile Header */}
        <header className="bg-white border-b border-gray-200 px-4 py-4 flex-shrink-0">
          <div className="flex items-center justify-between mb-3">
            <button
              onClick={() => setShowWelcomeScreen(true)}
              className="hover:opacity-80 transition-opacity"
            >
              <img src={logo} alt="TechBridge - Click to go home" className="h-8" />
            </button>
            <div className="flex items-center gap-2">
              {progress.learningStreak > 0 && (
                <div className="flex items-center gap-1 px-3 py-1 bg-orange-50 rounded-full">
                  <Flame className="w-4 h-4 text-orange-500" />
                  <span className="text-sm font-bold text-orange-700">{progress.learningStreak}</span>
                </div>
              )}
              <button
                onClick={() => setShowWelcomeScreen(true)}
                className="p-2 bg-gray-100 rounded-full"
              >
                <User className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>

          {/* Mobile Navigation */}
          <div className="grid grid-cols-5 gap-2">
            {[
              { id: 'chat', icon: MessageSquare, label: 'Chat' },
              { id: 'livehelp', icon: Camera, label: 'Live' },
              { id: 'videos', icon: Video, label: 'Videos' },
              { id: 'skills', icon: Award, label: 'Skills' },
              { id: 'scam', icon: Shield, label: 'Safety' },
            ].map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                onClick={() => setActiveSection(id as any)}
                className={`flex flex-col items-center gap-1 py-2 rounded-xl transition-all ${
                  activeSection === id
                    ? 'bg-teal-600 text-white'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs font-medium">{label}</span>
              </button>
            ))}
          </div>
        </header>

        {/* Mobile Content */}
        <div className="flex-1 overflow-y-auto">
          {activeSection === 'chat' && (
            <div className="flex flex-col h-full">
              <div className="flex-1 overflow-y-auto px-4 py-4">
                <div className="space-y-4">
                  {messages.map((message) => (
                    <div key={message.id} className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] ${message.type === 'user' ? 'bg-teal-600 text-white' : 'bg-white border border-gray-200'} rounded-xl px-4 py-3`}>
                        {message.isTyping ? (
                          <div className="flex gap-1">
                            <div className="w-2 h-2 bg-gray-400 rounded-full typing-dot" />
                            <div className="w-2 h-2 bg-gray-400 rounded-full typing-dot" />
                            <div className="w-2 h-2 bg-gray-400 rounded-full typing-dot" />
                          </div>
                        ) : (
                          <p className={`text-base leading-relaxed whitespace-pre-line ${message.type === 'user' ? '' : 'text-gray-800'}`}>
                            {message.content}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Mobile Input */}
              <div className="bg-white px-4 py-4 border-t border-gray-200">
                <div className="flex gap-2">
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="Ask a question..."
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:border-teal-500"
                  />
                  <button
                    onClick={handleSend}
                    disabled={!input.trim()}
                    className="px-4 py-3 bg-teal-600 text-white rounded-xl disabled:opacity-50"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                  <button
                    onClick={toggleVoice}
                    className={`px-4 py-3 rounded-xl ${isListening ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-600'}`}
                  >
                    {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'videos' && (
            <div className="px-4 py-4 space-y-4">
              <h2 className="text-xl font-bold text-gray-900">Video Lessons</h2>
              <p className="text-gray-600">Learn at your own pace</p>

              {videoLessons.slice(0, 8).map((video) => (
                <button
                  key={video.id}
                  onClick={() => {
                    setSelectedVideo(video.id);
                    handleVideoComplete(video.id);
                  }}
                  className="w-full bg-white rounded-2xl overflow-hidden shadow-md border border-gray-200 text-left"
                >
                  <div className="aspect-video relative">
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                      <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center shadow-lg">
                        <Play className="w-7 h-7 text-teal-600 ml-1" />
                      </div>
                    </div>
                    {progress.completedVideos.includes(video.id) && (
                      <div className="absolute top-3 right-3 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                        <CheckCircle className="w-5 h-5 text-white" />
                      </div>
                    )}
                    <div className="absolute bottom-3 left-3 px-2 py-1 bg-white rounded-full text-xs font-bold capitalize">
                      {video.difficulty}
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-gray-900 mb-1">{video.title}</h3>
                    <p className="text-sm text-gray-600">{video.description}</p>
                  </div>
                </button>
              ))}
            </div>
          )}

          {activeSection === 'skills' && (
            <div className="px-4 py-4 space-y-4">
              <h2 className="text-xl font-bold text-gray-900">Your Skills</h2>

              {/* Progress Summary */}
              <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-5 text-white">
                <div className="flex items-center gap-3 mb-3">
                  <Trophy className="w-6 h-6" />
                  <span className="font-bold">Learning Progress</span>
                </div>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold">{progress.completedVideos.length}</p>
                    <p className="text-xs opacity-90">Videos</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{progress.completedQuizzes.length}</p>
                    <p className="text-xs opacity-90">Quizzes</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{progress.masteredSkills.length}</p>
                    <p className="text-xs opacity-90">Mastered</p>
                  </div>
                </div>
              </div>

              {/* Skills List */}
              {skills.map((skill) => {
                const Icon = skill.icon;
                const isMastered = progress.masteredSkills.includes(skill.id);

                return (
                  <button
                    key={skill.id}
                    onClick={() => {
                      setCurrentQuiz(quizzes.find(q => q.skillId === skill.id) || quizzes[0]);
                      setShowQuiz(true);
                      setActiveSection('videos');
                    }}
                    className="w-full bg-white rounded-2xl p-4 shadow-md border border-gray-200 text-left"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${isMastered ? 'bg-green-100' : 'bg-blue-100'}`}>
                        {isMastered ? (
                          <CheckCircle className="w-6 h-6 text-green-600" />
                        ) : (
                          <Icon className="w-6 h-6 text-blue-600" />
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-900">{skill.title}</h3>
                        <p className="text-sm text-gray-600">{skill.description}</p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {activeSection === 'scam' && (
            <div className="px-4 py-4 space-y-4">
              <h2 className="text-lg font-semibold text-gray-900">Safety Check</h2>
              <p className="text-sm text-gray-600">Paste suspicious messages to check if they're scams</p>

              <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                <div className="flex gap-3">
                  <Shield className="w-6 h-6 text-blue-600 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-gray-900">You're in a Safe Place</h3>
                    <p className="text-sm text-gray-600">Paste any email, text, or message you're unsure about.</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl p-5 border border-gray-200">
                <label className="block mb-4">
                  <span className="text-base font-medium text-gray-900 mb-3 block">What did you receive?</span>
                  <textarea
                    value={scamInput}
                    onChange={(e) => setScamInput(e.target.value)}
                    rows={6}
                    placeholder="Paste the suspicious email, text, or message here..."
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  />
                </label>
                <button
                  onClick={handleScamCheck}
                  disabled={!scamInput.trim()}
                  className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white rounded-xl font-semibold transition-colors"
                >
                  Check for Scams
                </button>
              </div>

              {/* Results */}
              {scamResult && (
                <div className={`rounded-xl p-5 border ${scamResult.isLikelyScam ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'}`}>
                  <div className="flex items-center gap-3 mb-4">
                    {scamResult.isLikelyScam ? (
                      <>
                        <AlertTriangle className="w-6 h-6 text-red-600" />
                        <span className="text-base font-semibold text-red-800">Warning: Likely a Scam</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-6 h-6 text-green-600" />
                        <span className="text-base font-semibold text-green-800">Looks Safe</span>
                      </>
                    )}
                  </div>

                  {scamResult.concerns.length > 0 && (
                    <div className="mb-4">
                      <h4 className="font-semibold text-gray-900 mb-2">Concerns Found:</h4>
                      <ul className="space-y-2">
                        {scamResult.concerns.map((concern, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                            <span className="text-red-500 mt-0.5">!</span>
                            {concern}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Safety Tips:</h4>
                    <ul className="space-y-2">
                      {scamResult.safetyTips.map((tip, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                          <span className="text-blue-500 mt-0.5">?</span>
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* Safety Stats */}
              <div className="bg-white rounded-xl p-4 border border-gray-200">
                <p className="text-sm text-gray-600">
                  You've used Safety Check <strong>{progress.safetyChecksCompleted}</strong> times
                </p>
              </div>
            </div>
          )}

          {activeSection === 'livehelp' && (
            <div className="flex flex-col h-full">
              {!isVideoCallActive ? (
                /* Start Call Screen */
                <div className="flex-1 px-4 py-6 space-y-6">
                  <div className="text-center mb-6">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Camera className="w-10 h-10 text-green-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Live Help</h2>
                    <p className="text-gray-600 text-lg">Show me what you need help with</p>
                  </div>

                  <div className="bg-green-50 rounded-2xl p-6 border border-green-200">
                    <h3 className="font-bold text-gray-900 text-lg mb-4">How it works:</h3>
                    <div className="space-y-4">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 bg-green-600 text-white rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0">1</div>
                        <p className="text-gray-700 text-lg pt-1">Press the big green button below</p>
                      </div>
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 bg-green-600 text-white rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0">2</div>
                        <p className="text-gray-700 text-lg pt-1">Point your camera at what you need help with</p>
                      </div>
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 bg-green-600 text-white rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0">3</div>
                        <p className="text-gray-700 text-lg pt-1">I'll guide you step by step!</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl p-5 border border-gray-200">
                    <h4 className="font-semibold text-gray-900 mb-3">I can help with:</h4>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { icon: '📺', label: 'TV & Remote' },
                        { icon: '📱', label: 'Phone' },
                        { icon: '💻', label: 'Computer' },
                        { icon: '🔌', label: 'Any Device' },
                      ].map(item => (
                        <div key={item.label} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                          <span className="text-2xl">{item.icon}</span>
                          <span className="font-medium text-gray-700">{item.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={startVideoCall}
                    className="w-full py-5 bg-green-600 hover:bg-green-700 text-white text-xl font-bold rounded-2xl transition-all active:scale-[0.98] flex items-center justify-center gap-3"
                  >
                    <Camera className="w-7 h-7" />
                    Start Live Help
                  </button>
                </div>
              ) : (
                /* Active Call Screen */
                <div className="flex flex-col h-full">
                  {/* Video Feed */}
                  <div className="relative bg-black aspect-video">
                    <video
                      ref={(el) => { if (el && videoStream) el.srcObject = videoStream; }}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 px-3 py-1.5 bg-red-600 text-white rounded-full text-sm font-semibold flex items-center gap-2">
                      <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                      LIVE
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto px-4 py-4 bg-gray-50">
                    <div className="space-y-3">
                      {liveHelpMessages.map((msg) => (
                        <div key={msg.id} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                            msg.type === 'user'
                              ? 'bg-green-600 text-white'
                              : 'bg-white border border-gray-200 text-gray-800'
                          }`}>
                            <p className="text-base whitespace-pre-line leading-relaxed">{msg.content}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="bg-white px-4 py-3 border-t border-gray-200">
                    <div className="flex gap-2 mb-3 overflow-x-auto pb-2">
                      {['Help with this', 'What button?', 'Next step', "I don't understand"].map((text) => (
                        <button
                          key={text}
                          onClick={() => sendLiveHelpMessage(text)}
                          className="flex-shrink-0 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full text-sm font-medium transition-colors"
                        >
                          {text}
                        </button>
                      ))}
                    </div>
                    <button
                      onClick={endVideoCall}
                      className="w-full py-4 bg-red-600 hover:bg-red-700 text-white text-lg font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
                    >
                      <X className="w-5 h-5" />
                      End Call
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Desktop Welcome Screen
  if (showWelcomeScreen) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto py-12">
            <div className={`${LAYOUT.maxContentWidth} mx-auto ${LAYOUT.pagePadding} space-y-10`}>
              {/* Logo and Welcome */}
              <div className="text-center pt-4">
                <button
                  onClick={() => {
                    setShowNamePrompt(false);
                    setShowWelcomeScreen(true);
                  }}
                  className="hover:opacity-80 transition-opacity mx-auto block"
                >
                  <img src={logo} alt="TechBridge - Click to go home" className="h-16 mx-auto mb-8" />
                </button>
                <h1 className="text-3xl font-semibold text-gray-900 mb-2">Welcome back, {userName}</h1>
                <p className="text-lg text-gray-500">Ready to continue your learning journey?</p>
              </div>

              {/* Progress Card */}
              {progress.completedVideos.length > 0 && (
                <div className="bg-gradient-to-r from-teal-600 to-teal-700 rounded-xl p-8 text-white">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                        <Trophy className="w-6 h-6" />
                      </div>
                      <div>
                        <h2 className="text-xl font-semibold">Your Progress</h2>
                        <p className="text-teal-100 text-sm">Keep up the momentum</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-10">
                      <div className="text-center">
                        <p className="text-3xl font-bold">{progress.completedVideos.length}</p>
                        <p className="text-sm text-teal-100">Lessons</p>
                      </div>
                      <div className="text-center">
                        <p className="text-3xl font-bold">{progress.masteredSkills.length}</p>
                        <p className="text-sm text-teal-100">Skills</p>
                      </div>
                      <div className="text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <Flame className="w-5 h-5 text-orange-300" />
                          <p className="text-3xl font-bold">{progress.learningStreak}</p>
                        </div>
                        <p className="text-sm text-teal-100">Day Streak</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Main CTA */}
              <div className="text-center py-2">
                <button
                  onClick={handleStartTutorial}
                  className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-teal-600 hover:bg-teal-700 text-white rounded-xl transition-all active:scale-[0.98]"
                >
                  <Play className="w-5 h-5" />
                  <span className="text-lg font-semibold">Continue Learning</span>
                </button>
              </div>

              {/* Quick Access Cards */}
              <div>
                <p className="text-sm font-medium text-gray-400 text-center mb-6 uppercase tracking-wide">Or jump to</p>
                <div className="grid grid-cols-5 gap-4">
                  {[
                    { id: 'chat', icon: MessageSquare, label: 'Chat', desc: 'Ask questions', bgColor: 'bg-teal-50', iconColor: 'text-teal-600' },
                    { id: 'livehelp', icon: Camera, label: 'Live Help', desc: 'Show & get help', bgColor: 'bg-green-50', iconColor: 'text-green-600' },
                    { id: 'videos', icon: Video, label: 'Videos', desc: 'Watch lessons', bgColor: 'bg-indigo-50', iconColor: 'text-indigo-600' },
                    { id: 'safety', icon: Shield, label: 'Safety', desc: 'Check for scams', bgColor: 'bg-blue-50', iconColor: 'text-blue-600' },
                    { id: 'skills', icon: Award, label: 'Skills', desc: 'Track progress', bgColor: 'bg-purple-50', iconColor: 'text-purple-600' },
                  ].map(({ id, icon: Icon, label, desc, bgColor, iconColor }) => (
                    <button
                      key={id}
                      onClick={() => handleQuickStart(id)}
                      className="bg-white rounded-xl p-6 border border-gray-200 hover:border-gray-300 hover:shadow-md transition-all text-center group"
                    >
                      <div className={`w-12 h-12 ${bgColor} rounded-lg flex items-center justify-center mx-auto mb-4 group-hover:scale-105 transition-transform`}>
                        <Icon className={`w-6 h-6 ${iconColor}`} />
                      </div>
                      <h3 className="text-base font-semibold text-gray-900 mb-1">{label}</h3>
                      <p className="text-sm text-gray-500">{desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Desktop Main Interface
  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className={`bg-white flex flex-col flex-shrink-0 transition-all duration-200 ${isSidebarExpanded ? LAYOUT.sidebarExpanded : LAYOUT.sidebarCollapsed} border-r border-gray-200`}>
        {/* Logo - clickable to go home */}
        <div className={`h-16 flex items-center border-b border-gray-100 ${isSidebarExpanded ? 'px-5' : 'px-3'}`}>
          {isSidebarExpanded ? (
            <div className="flex items-center justify-between w-full">
              <button
                onClick={() => setShowWelcomeScreen(true)}
                className="hover:opacity-80 transition-opacity"
                title="Go to Home"
              >
                <img src={logo} alt="TechBridge - Click to go home" className="h-8" />
              </button>
              <button onClick={() => setIsSidebarExpanded(false)} className="p-1.5 hover:bg-gray-100 rounded-md transition-colors">
                <ChevronLeft className="w-4 h-4 text-gray-500" />
              </button>
            </div>
          ) : (
            <button onClick={() => setIsSidebarExpanded(true)} className="w-full p-2 hover:bg-gray-100 rounded-md transition-colors">
              <Menu className="w-5 h-5 text-gray-500 mx-auto" />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className={`py-4 ${isSidebarExpanded ? 'px-3' : 'px-2'}`}>
          {[
            { id: 'chat', icon: MessageSquare, label: 'Chat' },
            { id: 'livehelp', icon: Camera, label: 'Live Help' },
            { id: 'videos', icon: Video, label: 'Video Lessons' },
            { id: 'skills', icon: Award, label: 'My Skills' },
          ].map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              onClick={() => setActiveSection(id as any)}
              className={`w-full flex items-center ${isSidebarExpanded ? 'gap-3 px-3' : 'justify-center'} py-2.5 mb-1 rounded-lg transition-colors ${
                activeSection === id
                  ? 'bg-teal-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {isSidebarExpanded && <span className="font-medium text-sm">{label}</span>}
            </button>
          ))}
        </nav>

        {/* Divider */}
        <div className="mx-3 border-t border-gray-100" />

        {/* Quick Actions */}
        <div className={`flex-1 overflow-y-auto py-4 ${isSidebarExpanded ? 'px-3' : 'px-2'}`}>
          {isSidebarExpanded && (
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-3 px-1">Quick Actions</p>
          )}
          <button
            onClick={() => setActiveSection('scam')}
            className={`w-full flex items-center ${isSidebarExpanded ? 'gap-3 px-3 py-2.5' : 'p-2.5 justify-center'} rounded-lg bg-blue-50 hover:bg-blue-100 transition-colors`}
          >
            <div className={`w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center ${!isSidebarExpanded && 'mx-auto'}`}>
              <Shield className="w-4 h-4 text-white" />
            </div>
            {isSidebarExpanded && (
              <div className="flex-1 min-w-0 text-left">
                <div className="text-sm font-medium text-gray-900">Safety Check</div>
                <div className="text-xs text-blue-600">Check for scams</div>
              </div>
            )}
          </button>

          {/* Learning Streak */}
          {isSidebarExpanded && progress.learningStreak > 0 && (
            <div className="mt-4 bg-orange-50 rounded-lg p-3">
              <div className="flex items-center gap-2.5">
                <Flame className="w-5 h-5 text-orange-500" />
                <div>
                  <p className="text-lg font-semibold text-gray-900">{progress.learningStreak}</p>
                  <p className="text-xs text-orange-600">Day Streak</p>
                </div>
              </div>
            </div>
          )}

          {/* Skills Summary */}
          {isSidebarExpanded && (
            <div className="mt-6">
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-3 px-1">Your Skills</p>
              <div className="space-y-1">
                {skills.slice(0, 4).map((skill) => {
                  const Icon = skill.icon;
                  const isMastered = progress.masteredSkills.includes(skill.id);
                  return (
                    <div key={skill.id} className="flex items-center gap-2.5 px-2 py-2 rounded-md hover:bg-gray-50 transition-colors">
                      <div className={`w-7 h-7 rounded-md flex items-center justify-center ${isMastered ? 'bg-green-100' : 'bg-gray-100'}`}>
                        {isMastered ? (
                          <CheckCircle className="w-3.5 h-3.5 text-green-600" />
                        ) : (
                          <Icon className="w-3.5 h-3.5 text-gray-500" />
                        )}
                      </div>
                      <span className="text-sm text-gray-700">{skill.title}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className={`border-t border-gray-100 ${isSidebarExpanded ? 'p-3' : 'p-2'}`}>
          <button
            onClick={() => setShowWelcomeScreen(true)}
            className={`w-full flex items-center ${isSidebarExpanded ? 'gap-2.5 px-3' : 'justify-center'} py-2.5 rounded-lg hover:bg-gray-100 transition-colors`}
          >
            <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-gray-600" />
            </div>
            {isSidebarExpanded && <span className="text-sm font-medium text-gray-700">{userName}</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Chat Section */}
        {activeSection === 'chat' && (
          <>
            <header className="h-16 bg-white border-b border-gray-200 flex-shrink-0">
              <div className={`${LAYOUT.maxContentWidth} mx-auto h-full ${LAYOUT.pagePadding} flex items-center justify-between`}>
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">Learning Chat</h2>
                  <p className="text-sm text-gray-500">Ask me anything about technology</p>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-teal-50 rounded-full">
                  <div className="w-2 h-2 bg-teal-500 rounded-full animate-pulse" />
                  <span className="text-xs text-teal-700 font-medium">AI Active</span>
                </div>
              </div>
            </header>

            <div className="flex-1 overflow-y-auto">
              <div className={`${LAYOUT.maxContentWidth} mx-auto ${LAYOUT.pagePadding} py-8 space-y-6`}>
                {messages.length === 0 ? (
                  /* Suggested Prompts */
                  <div className="space-y-8">
                    <div className="text-center py-6">
                      <div className="w-14 h-14 bg-teal-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                        <Sparkles className="w-7 h-7 text-teal-600" />
                      </div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">What would you like to learn?</h3>
                      <p className="text-gray-500">Choose a topic or type your own question</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      {[
                        { icon: Mail, text: 'How do I send an email?', topic: 'Email' },
                        { icon: Shield, text: 'How do I stay safe online?', topic: 'Safety' },
                        { icon: Brain, text: 'What is AI?', topic: 'AI' },
                        { icon: ShoppingBag, text: 'How do I shop online safely?', topic: 'Shopping' },
                      ].map(({ icon: Icon, text, topic }) => (
                        <button
                          key={text}
                          onClick={() => {
                            setInput(text);
                            setTimeout(handleSend, 100);
                          }}
                          className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-200 hover:border-gray-300 hover:shadow-sm transition-all text-left"
                        >
                          <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                            <Icon className="w-5 h-5 text-gray-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 text-sm">{text}</p>
                            <p className="text-xs text-gray-400">{topic}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  /* Messages */
                  messages.map((message) => (
                    <div key={message.id} className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                      <div className={`max-w-[640px] ${message.type === 'user' ? 'bg-teal-600 text-white' : 'bg-white border border-gray-200'} rounded-xl px-5 py-3.5`}>
                        {message.isTyping ? (
                          <div className="flex gap-1.5 py-1">
                            <div className="w-2 h-2 bg-gray-400 rounded-full typing-dot" />
                            <div className="w-2 h-2 bg-gray-400 rounded-full typing-dot" />
                            <div className="w-2 h-2 bg-gray-400 rounded-full typing-dot" />
                          </div>
                        ) : (
                          <p className={`text-sm leading-relaxed whitespace-pre-line ${message.type === 'user' ? '' : 'text-gray-700'}`}>
                            {message.content}
                          </p>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Input Area */}
            <div className="bg-white border-t border-gray-200 py-4">
              <div className={`${LAYOUT.maxContentWidth} mx-auto ${LAYOUT.pagePadding}`}>
                <div className="flex gap-3">
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                    placeholder="Type your question..."
                    className="flex-1 px-4 py-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
                  />
                  <button
                    onClick={handleSend}
                    disabled={!input.trim()}
                    className="px-4 py-3 bg-teal-600 hover:bg-teal-700 disabled:bg-gray-200 disabled:text-gray-400 text-white rounded-lg transition-colors"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                  <button
                    onClick={toggleVoice}
                    className={`px-4 py-3 rounded-lg transition-colors ${isListening ? 'bg-red-500 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-600'}`}
                  >
                    {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Videos Section */}
        {activeSection === 'videos' && (
          <>
            <header className="h-16 bg-white border-b border-gray-200 flex-shrink-0">
              <div className={`${LAYOUT.maxContentWidth} mx-auto h-full ${LAYOUT.pagePadding} flex items-center justify-between`}>
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">Video Lessons</h2>
                  <p className="text-sm text-gray-500">
                    {progress.completedVideos.length} of {videoLessons.length} completed
                  </p>
                </div>
                <div className="h-1.5 w-32 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-teal-500 rounded-full transition-all"
                    style={{ width: `${(progress.completedVideos.length / videoLessons.length) * 100}%` }}
                  />
                </div>
              </div>
            </header>

            <div className="flex-1 overflow-y-auto">
              <div className={`${LAYOUT.maxContentWidth} mx-auto ${LAYOUT.pagePadding} py-8`}>
                {showQuiz ? (
                  /* Quiz View */
                  <div className={`${LAYOUT.narrowContentWidth} mx-auto space-y-5`}>
                    {showQuizResults ? (
                      /* Quiz Results */
                      <div className="bg-white rounded-xl p-8 border border-gray-200 text-center">
                        <div className="w-16 h-16 bg-teal-600 rounded-xl flex items-center justify-center mx-auto mb-5">
                          <Award className="w-8 h-8 text-white" />
                        </div>
                        <h2 className="text-2xl font-semibold text-gray-900 mb-2">Quiz Complete</h2>
                        <p className="text-4xl font-bold text-teal-600 mb-3">{quizScore}/{currentQuiz.questions.length}</p>
                        <p className="text-gray-500 mb-6">
                          {quizScore >= currentQuiz.questions.length * 0.8
                            ? 'Excellent! You\'ve mastered this skill.'
                            : 'Keep practicing to master this skill.'}
                        </p>
                        <button
                          onClick={handleRestartQuiz}
                          className="px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-medium transition-colors"
                        >
                          Continue Learning
                        </button>
                      </div>
                    ) : (
                      /* Quiz Questions */
                      <>
                        <div className="bg-white rounded-lg p-4 border border-gray-200">
                          <div className="flex justify-between mb-2">
                            <span className="text-sm font-medium text-gray-700">
                              Question {currentQuestionIndex + 1} of {currentQuiz.questions.length}
                            </span>
                            <span className="text-sm font-medium text-teal-600">Score: {quizScore}</span>
                          </div>
                          <div className="w-full bg-gray-100 h-1.5 rounded-full">
                            <div
                              className="bg-teal-500 h-full rounded-full transition-all animate-progress"
                              style={{ width: `${((currentQuestionIndex + 1) / currentQuiz.questions.length) * 100}%` }}
                            />
                          </div>
                        </div>

                        <div className="bg-white rounded-xl p-6 border border-gray-200">
                          <h3 className="text-lg font-semibold text-gray-900 mb-5">
                            {currentQuiz.questions[currentQuestionIndex].question}
                          </h3>
                          <div className="space-y-2">
                            {currentQuiz.questions[currentQuestionIndex].options.map((option, index) => (
                              <button
                                key={index}
                                onClick={() => handleAnswerSelect(index)}
                                className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                                  selectedAnswer === index
                                    ? 'bg-teal-600 text-white'
                                    : 'bg-gray-50 text-gray-700 border border-gray-200 hover:border-teal-300'
                                }`}
                              >
                                {option}
                              </button>
                            ))}
                          </div>
                        </div>

                        <button
                          onClick={handleNextQuestion}
                          disabled={selectedAnswer === null}
                          className="w-full py-3 bg-teal-600 hover:bg-teal-700 disabled:bg-gray-200 disabled:text-gray-400 text-white rounded-lg font-medium transition-colors"
                        >
                          {currentQuestionIndex < currentQuiz.questions.length - 1 ? 'Next Question' : 'See Results'}
                        </button>
                      </>
                    )}
                  </div>
                ) : (
                  /* Video Grid */
                  <div className="grid grid-cols-2 gap-4">
                    {videoLessons.map((video) => {
                      const isCompleted = progress.completedVideos.includes(video.id);
                      return (
                        <button
                          key={video.id}
                          onClick={() => {
                            handleVideoComplete(video.id);
                            setSelectedVideo(video.id);
                          }}
                          className="bg-white rounded-xl overflow-hidden border border-gray-200 hover:border-gray-300 hover:shadow-md transition-all text-left group"
                        >
                          <div className="aspect-video relative">
                            <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                              <div className="w-12 h-12 bg-white/95 rounded-full flex items-center justify-center group-hover:scale-105 transition-transform">
                                <Play className="w-5 h-5 text-teal-600 ml-0.5" />
                              </div>
                            </div>
                            {isCompleted && (
                              <div className="absolute top-2.5 right-2.5 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                                <CheckCircle className="w-4 h-4 text-white" />
                              </div>
                            )}
                            <div className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-white/95 rounded text-xs font-medium capitalize text-gray-700">
                              {video.difficulty}
                            </div>
                            <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 bg-black/60 text-white text-xs font-medium rounded">
                              {video.duration}
                            </div>
                          </div>
                          <div className="p-4">
                            <h3 className="font-medium text-gray-900 text-sm mb-1 group-hover:text-teal-600 transition-colors">
                              {video.title}
                            </h3>
                            <p className="text-xs text-gray-500 line-clamp-2">{video.description}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {/* Skills Section */}
        {activeSection === 'skills' && (
          <>
            <header className="h-16 bg-white border-b border-gray-200 flex-shrink-0">
              <div className={`${LAYOUT.maxContentWidth} mx-auto h-full ${LAYOUT.pagePadding} flex items-center`}>
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">My Skills</h2>
                  <p className="text-sm text-gray-500">Track your learning progress</p>
                </div>
              </div>
            </header>

            <div className="flex-1 overflow-y-auto">
              <div className={`${LAYOUT.maxContentWidth} mx-auto ${LAYOUT.pagePadding} py-8 space-y-6`}>
                {/* Progress Summary */}
                <div className="bg-gradient-to-r from-teal-600 to-teal-700 rounded-xl p-6 text-white">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                        <Trophy className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold">Learning Progress</h3>
                        <p className="text-sm text-teal-100">Level: {progress.skillLevel}</p>
                      </div>
                    </div>
                    <div className="flex gap-10">
                      <div className="text-center">
                        <p className="text-2xl font-bold">{progress.completedVideos.length}</p>
                        <p className="text-xs text-teal-100">Videos</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold">{progress.completedQuizzes.length}</p>
                        <p className="text-xs text-teal-100">Quizzes</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold">{progress.masteredSkills.length}</p>
                        <p className="text-xs text-teal-100">Mastered</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Skills Grid */}
                <div className="grid grid-cols-2 gap-4">
                  {skills.map((skill) => {
                    const Icon = skill.icon;
                    const isMastered = progress.masteredSkills.includes(skill.id);
                    const quiz = quizzes.find(q => q.skillId === skill.id);

                    return (
                      <button
                        key={skill.id}
                        onClick={() => {
                          if (quiz) {
                            setCurrentQuiz(quiz);
                            setShowQuiz(true);
                            setActiveSection('videos');
                          }
                        }}
                        className="bg-white rounded-xl p-5 border border-gray-200 hover:border-gray-300 hover:shadow-sm transition-all text-left group"
                      >
                        <div className="flex items-start gap-4">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isMastered ? 'bg-green-100' : 'bg-gray-100'}`}>
                            {isMastered ? (
                              <CheckCircle className="w-5 h-5 text-green-600" />
                            ) : (
                              <Icon className="w-5 h-5 text-gray-600" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium text-gray-900 mb-1">{skill.title}</h3>
                            <p className="text-sm text-gray-500 mb-2 line-clamp-1">{skill.description}</p>
                            <span className={`inline-block px-2 py-0.5 text-xs font-medium rounded ${
                              isMastered ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                            }`}>
                              {isMastered ? 'Mastered' : skill.category}
                            </span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600 transition-colors" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </>
        )}

        {/* Safety Check Section */}
        {activeSection === 'scam' && (
          <>
            <header className="h-16 bg-white border-b border-gray-200 flex-shrink-0">
              <div className={`${LAYOUT.maxContentWidth} mx-auto h-full ${LAYOUT.pagePadding} flex items-center`}>
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">Safety Check</h2>
                  <p className="text-sm text-gray-500">Check suspicious messages for scams</p>
                </div>
              </div>
            </header>

            <div className="flex-1 overflow-y-auto">
              <div className={`${LAYOUT.maxContentWidth} mx-auto ${LAYOUT.pagePadding} py-8`}>
                <div className="grid grid-cols-3 gap-6">
                  {/* Info Panel */}
                  <div className="bg-blue-50 rounded-xl p-5 border border-blue-100">
                    <div className="flex flex-col items-center text-center gap-3">
                      <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center">
                        <Shield className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-1">You're Safe Here</h3>
                        <p className="text-sm text-gray-600">Paste any suspicious email or message and I'll analyze it.</p>
                      </div>
                      <div className="text-sm text-blue-700 font-medium">
                        Checks completed: {progress.safetyChecksCompleted}
                      </div>
                    </div>
                  </div>

                  {/* Input Form */}
                  <div className="col-span-2 bg-white rounded-xl p-6 border border-gray-200">
                    <label className="block mb-4">
                      <span className="text-lg font-semibold text-gray-900 mb-3 block">What did you receive?</span>
                      <textarea
                        value={scamInput}
                        onChange={(e) => {
                          setScamInput(e.target.value);
                          setScamResult(null);
                        }}
                        rows={8}
                        placeholder="Paste the suspicious email, text message, or any content you're unsure about..."
                        className="w-full px-5 py-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none text-base"
                      />
                    </label>
                    <button
                      onClick={handleScamCheck}
                      disabled={!scamInput.trim()}
                      className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white rounded-xl font-semibold transition-colors"
                    >
                      Analyze for Scams
                    </button>
                  </div>
                </div>

                {/* Results */}
                {scamResult && (
                  <div className={`mt-6 rounded-xl p-6 border animate-fade-in ${
                    scamResult.isLikelyScam ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'
                  }`}>
                    <div className="flex items-center gap-4 mb-6">
                      {scamResult.isLikelyScam ? (
                        <>
                          <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center">
                            <AlertTriangle className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-red-800">Warning: This looks like a scam</h3>
                            <p className="text-sm text-red-700">Do not respond or click any links</p>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center">
                            <CheckCircle className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-green-800">This appears to be safe</h3>
                            <p className="text-sm text-green-700">No obvious scam indicators found</p>
                          </div>
                        </>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                      {scamResult.concerns.length > 0 && (
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-3">Concerns Found:</h4>
                          <ul className="space-y-2">
                            {scamResult.concerns.map((concern, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                                <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                                {concern}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div>
                        <h4 className="font-semibold text-gray-900 mb-3">Safety Tips:</h4>
                        <ul className="space-y-2">
                          {scamResult.safetyTips.map((tip, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                              <Shield className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                              {tip}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {/* Live Help Section */}
        {activeSection === 'livehelp' && (
          <>
            <header className="h-16 bg-white border-b border-gray-200 flex-shrink-0">
              <div className={`${LAYOUT.maxContentWidth} mx-auto h-full ${LAYOUT.pagePadding} flex items-center justify-between`}>
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">Live Help</h2>
                  <p className="text-sm text-gray-500">Show me what you need help with</p>
                </div>
                {isVideoCallActive && (
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-red-50 rounded-full">
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                    <span className="text-xs text-red-700 font-medium">LIVE</span>
                  </div>
                )}
              </div>
            </header>

            <div className="flex-1 overflow-y-auto">
              <div className={`${LAYOUT.maxContentWidth} mx-auto ${LAYOUT.pagePadding} py-8`}>
                {!isVideoCallActive ? (
                  /* Start Call Screen - Desktop */
                  <div className="grid grid-cols-2 gap-8">
                    {/* Left side - Instructions */}
                    <div className="space-y-6">
                      <div className="bg-green-50 rounded-2xl p-8 border border-green-200">
                        <div className="flex items-center gap-4 mb-6">
                          <div className="w-16 h-16 bg-green-600 rounded-xl flex items-center justify-center">
                            <Camera className="w-8 h-8 text-white" />
                          </div>
                          <div>
                            <h3 className="text-2xl font-bold text-gray-900">Get Live Help</h3>
                            <p className="text-gray-600">Point your camera and get guided help</p>
                          </div>
                        </div>

                        <h4 className="font-bold text-gray-900 text-lg mb-4">How it works:</h4>
                        <div className="space-y-4">
                          <div className="flex items-start gap-4">
                            <div className="w-10 h-10 bg-green-600 text-white rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0">1</div>
                            <div>
                              <p className="font-semibold text-gray-900">Click "Start Live Help"</p>
                              <p className="text-gray-600 text-sm">Allow camera access when asked</p>
                            </div>
                          </div>
                          <div className="flex items-start gap-4">
                            <div className="w-10 h-10 bg-green-600 text-white rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0">2</div>
                            <div>
                              <p className="font-semibold text-gray-900">Point at what you need help with</p>
                              <p className="text-gray-600 text-sm">TV remote, phone, computer, or any device</p>
                            </div>
                          </div>
                          <div className="flex items-start gap-4">
                            <div className="w-10 h-10 bg-green-600 text-white rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0">3</div>
                            <div>
                              <p className="font-semibold text-gray-900">Get step-by-step guidance</p>
                              <p className="text-gray-600 text-sm">I'll walk you through it!</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={startVideoCall}
                        className="w-full py-5 bg-green-600 hover:bg-green-700 text-white text-xl font-bold rounded-2xl transition-all active:scale-[0.98] flex items-center justify-center gap-3"
                      >
                        <Camera className="w-7 h-7" />
                        Start Live Help
                      </button>
                    </div>

                    {/* Right side - What I can help with */}
                    <div className="space-y-6">
                      <div className="bg-white rounded-2xl p-6 border border-gray-200">
                        <h4 className="font-bold text-gray-900 text-lg mb-4">I can help with:</h4>
                        <div className="grid grid-cols-2 gap-4">
                          {[
                            { icon: '📺', label: 'TV & Remote Control', desc: 'Turn on, change channels, adjust volume' },
                            { icon: '📱', label: 'Phone & Tablet', desc: 'Make calls, send messages, use apps' },
                            { icon: '💻', label: 'Computer & Laptop', desc: 'Email, internet, programs' },
                            { icon: '🔌', label: 'Any Device', desc: 'Buttons, screens, cables' },
                          ].map(item => (
                            <div key={item.label} className="p-4 bg-gray-50 rounded-xl">
                              <span className="text-3xl mb-2 block">{item.icon}</span>
                              <h5 className="font-semibold text-gray-900">{item.label}</h5>
                              <p className="text-sm text-gray-600">{item.desc}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="bg-blue-50 rounded-xl p-5 border border-blue-100">
                        <div className="flex items-start gap-3">
                          <HelpCircle className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
                          <div>
                            <h4 className="font-semibold text-gray-900 mb-1">Don't have a camera?</h4>
                            <p className="text-sm text-gray-600">No problem! You can also describe what you need help with in the Chat section, and I'll guide you with clear instructions.</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Active Call Screen - Desktop */
                  <div className="grid grid-cols-2 gap-6">
                    {/* Video Feed */}
                    <div className="space-y-4">
                      <div className="relative bg-black rounded-2xl overflow-hidden aspect-video">
                        <video
                          ref={(el) => { if (el && videoStream) el.srcObject = videoStream; }}
                          autoPlay
                          playsInline
                          muted
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-4 left-4 px-3 py-1.5 bg-red-600 text-white rounded-full text-sm font-semibold flex items-center gap-2">
                          <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                          LIVE
                        </div>
                      </div>

                      <button
                        onClick={endVideoCall}
                        className="w-full py-4 bg-red-600 hover:bg-red-700 text-white text-lg font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
                      >
                        <X className="w-5 h-5" />
                        End Live Help
                      </button>
                    </div>

                    {/* Chat & Actions */}
                    <div className="bg-white rounded-2xl border border-gray-200 flex flex-col h-[500px]">
                      {/* Messages */}
                      <div className="flex-1 overflow-y-auto p-4">
                        <div className="space-y-4">
                          {liveHelpMessages.map((msg) => (
                            <div key={msg.id} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                              <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                                msg.type === 'user'
                                  ? 'bg-green-600 text-white'
                                  : 'bg-gray-100 text-gray-800'
                              }`}>
                                <p className="text-base whitespace-pre-line leading-relaxed">{msg.content}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Quick Actions */}
                      <div className="border-t border-gray-200 p-4">
                        <p className="text-sm text-gray-500 mb-3">Quick responses:</p>
                        <div className="flex flex-wrap gap-2">
                          {['Help with this', 'What button do I press?', 'Next step please', "I don't understand", 'Show me again'].map((text) => (
                            <button
                              key={text}
                              onClick={() => sendLiveHelpMessage(text)}
                              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full text-sm font-medium transition-colors"
                            >
                              {text}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
