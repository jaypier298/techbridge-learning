import { Clock, AlertCircle, ChevronRight, Sparkles } from 'lucide-react';

interface DashboardProps {
  onModuleSelect: (moduleId: string) => void;
}

export function Dashboard({ onModuleSelect }: DashboardProps) {
  const recommendedCourses = [
    {
      id: '1',
      title: 'Navigating Email Apps',
      description: 'Learn to send, receive, and organize emails safely',
      progress: 45,
      difficulty: 'Beginner',
      duration: '25 min',
      aiRecommendation: 'Based on your current skill level'
    },
    {
      id: '2',
      title: 'Introduction to ChatGPT',
      description: 'Understand AI assistants and how to use them effectively',
      progress: 0,
      difficulty: 'Beginner',
      duration: '30 min',
      aiRecommendation: 'Popular among learners like you'
    },
    {
      id: '3',
      title: 'Online Shopping Safety',
      description: 'Shop online confidently while staying protected',
      progress: 0,
      difficulty: 'Beginner',
      duration: '20 min',
      aiRecommendation: 'Recommended for your safety'
    },
  ];

  const recentActivity = [
    { title: 'Completed: Basic Computer Skills', time: '2 days ago' },
    { title: 'Started: Navigating Email Apps', time: '3 days ago' },
    { title: 'Achievement Unlocked: First Course!', time: '5 days ago' },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome back, Margaret!</h1>
        <p className="text-lg text-gray-600">Let's continue your learning journey today</p>
      </div>

      {/* AI Insights Card */}
      <div className="border-2 border-blue-300 bg-blue-50 p-6 mb-8">
        <div className="flex items-start gap-4">
          <div className="p-3 border-2 border-blue-500">
            <Sparkles className="w-6 h-6 text-blue-500" />
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">AI Learning Insights</h2>
            <p className="text-gray-700 mb-4">
              You're making excellent progress! Based on your learning style, we recommend taking breaks every 20 minutes. 
              You've shown strong understanding of basic concepts - ready for intermediate material.
            </p>
            <div className="flex gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 border-2 border-blue-500"></div>
                <span className="text-gray-700">Learning pace: Steady</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 border-2 border-blue-500"></div>
                <span className="text-gray-700">Retention: High</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-6">
          {/* Recommended Courses */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-semibold text-gray-900">Recommended for You</h2>
              <span className="text-sm text-gray-500 flex items-center gap-1">
                <Sparkles className="w-4 h-4" />
                AI-Personalized
              </span>
            </div>
            <div className="space-y-4">
              {recommendedCourses.map((course) => (
                <div
                  key={course.id}
                  className="bg-white border-2 border-gray-300 p-6 hover:border-blue-400 transition-colors cursor-pointer"
                  onClick={() => onModuleSelect(course.id)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">{course.title}</h3>
                      <p className="text-gray-600 mb-3">{course.description}</p>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {course.duration}
                        </span>
                        <span className="px-3 py-1 border-2 border-blue-300 text-blue-700">
                          {course.difficulty}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="w-6 h-6 text-gray-400" />
                  </div>
                  
                  {course.progress > 0 && (
                    <div className="mb-3">
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-gray-600">Progress</span>
                        <span className="text-gray-900 font-medium">{course.progress}%</span>
                      </div>
                      <div className="w-full border-2 border-gray-300 h-4">
                        <div
                          className="bg-blue-400 h-full transition-all"
                          style={{ width: `${course.progress}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-2 text-sm text-blue-600">
                    <Sparkles className="w-4 h-4" />
                    <span>{course.aiRecommendation}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Safety Alert */}
          <div className="bg-white border-2 border-blue-300 p-5">
            <div className="flex items-start gap-3 mb-3">
              <AlertCircle className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">Safety Tip</h3>
                <p className="text-sm text-gray-700">
                  New email scam detected targeting older adults. Learn how to identify suspicious emails.
                </p>
              </div>
            </div>
            <button className="w-full mt-3 px-4 py-2 border-2 border-blue-500 bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors">
              Learn More
            </button>
          </div>

          {/* Recent Activity */}
          <div className="bg-white border-2 border-gray-300 p-5">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Recent Activity
            </h3>
            <div className="space-y-3">
              {recentActivity.map((activity, index) => (
                <div key={index} className="pb-3 border-b border-gray-300 last:border-0 last:pb-0">
                  <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                  <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="bg-white border-2 border-gray-300 p-5">
            <h3 className="font-semibold text-gray-900 mb-4">Your Stats</h3>
            <div className="space-y-4">
              <div className="pb-3 border-b border-gray-300">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Courses Completed</span>
                  <span className="text-2xl font-bold text-blue-500">3</span>
                </div>
              </div>
              <div className="pb-3 border-b border-gray-300">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Learning Streak</span>
                  <span className="text-2xl font-bold text-blue-500">7 days</span>
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Achievements</span>
                  <span className="text-2xl font-bold text-blue-500">5</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}