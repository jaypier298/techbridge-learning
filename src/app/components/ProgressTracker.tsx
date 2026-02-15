import { Award, Calendar, Target, TrendingUp, BookOpen, Clock, Flame, Star } from 'lucide-react';

export function ProgressTracker() {
  const weeklyActivity = [
    { day: 'Mon', minutes: 25, completed: true },
    { day: 'Tue', minutes: 30, completed: true },
    { day: 'Wed', minutes: 20, completed: true },
    { day: 'Thu', minutes: 35, completed: true },
    { day: 'Fri', minutes: 28, completed: true },
    { day: 'Sat', minutes: 15, completed: true },
    { day: 'Sun', minutes: 22, completed: true }
  ];

  const achievements = [
    { id: 1, title: 'First Steps', description: 'Completed your first lesson', icon: '🎯', unlocked: true, date: 'Jan 10' },
    { id: 2, title: 'Week Warrior', description: '7-day learning streak', icon: '🔥', unlocked: true, date: 'Jan 15' },
    { id: 3, title: 'Safety Expert', description: 'Completed all safety modules', icon: '🛡️', unlocked: true, date: 'Jan 18' },
    { id: 4, title: 'Course Champion', description: 'Completed 5 courses', icon: '🏆', unlocked: false, progress: 60 },
    { id: 5, title: 'Practice Master', description: 'Completed 20 practice sessions', icon: '⭐', unlocked: false, progress: 40 },
    { id: 6, title: 'Knowledge Seeker', description: 'Spent 10 hours learning', icon: '📚', unlocked: false, progress: 75 }
  ];

  const coursesInProgress = [
    { id: 1, title: 'Navigating Email Apps', progress: 45, lastAccessed: '2 hours ago' },
    { id: 2, title: 'Introduction to ChatGPT', progress: 15, lastAccessed: '1 day ago' },
    { id: 3, title: 'Online Shopping Safety', progress: 0, lastAccessed: 'Not started' }
  ];

  const learningStats = [
    { label: 'Total Learning Time', value: '7.5 hours', icon: Clock, color: 'blue' },
    { label: 'Courses Completed', value: '3', icon: BookOpen, color: 'blue' },
    { label: 'Current Streak', value: '7 days', icon: Flame, color: 'blue' },
    { label: 'Achievement Score', value: '850', icon: Star, color: 'blue' }
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Progress</h1>
        <p className="text-lg text-gray-600">Track your learning journey and celebrate your achievements</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {learningStats.map((stat, index) => {
          const Icon = stat.icon;
          
          return (
            <div key={index} className="bg-white border-2 border-gray-300 p-5">
              <div className="inline-flex p-3 border-2 border-blue-400 mb-3">
                <Icon className="w-6 h-6 text-blue-500" />
              </div>
              <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Weekly Activity */}
        <div className="lg:col-span-2">
          <div className="bg-white border-2 border-gray-300 p-6 mb-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Weekly Activity
              </h2>
              <div className="flex items-center gap-2 text-sm text-blue-600">
                <TrendingUp className="w-4 h-4" />
                <span>+12% from last week</span>
              </div>
            </div>
            <div className="flex items-end justify-between gap-2 h-48">
              {weeklyActivity.map((day, index) => {
                const maxMinutes = Math.max(...weeklyActivity.map(d => d.minutes));
                const height = (day.minutes / maxMinutes) * 100;
                
                return (
                  <div key={index} className="flex-1 flex flex-col items-center gap-2">
                    <div className="w-full flex flex-col justify-end h-40">
                      <div
                        className="w-full border-2 border-blue-500 bg-blue-100"
                        style={{ height: `${height}%` }}
                      >
                        <div className="text-xs text-gray-700 text-center pt-2 font-medium">
                          {day.minutes}m
                        </div>
                      </div>
                    </div>
                    <span className="text-sm text-gray-600 font-medium">{day.day}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Courses in Progress */}
          <div className="bg-white border-2 border-gray-300 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Target className="w-5 h-5" />
              Courses in Progress
            </h2>
            <div className="space-y-4">
              {coursesInProgress.map((course) => (
                <div key={course.id} className="border-b-2 border-gray-200 pb-4 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium text-gray-900">{course.title}</h3>
                    <span className="text-sm text-gray-500">{course.lastAccessed}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 border-2 border-gray-300 h-4">
                      <div
                        className="bg-blue-400 h-full transition-all"
                        style={{ width: `${course.progress}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium text-gray-900">{course.progress}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Achievements */}
        <div>
          <div className="bg-white border-2 border-gray-300 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Award className="w-5 h-5" />
              Achievements
            </h2>
            <div className="space-y-3">
              {achievements.map((achievement) => (
                <div
                  key={achievement.id}
                  className={`p-4 border-2 ${
                    achievement.unlocked
                      ? 'bg-blue-50 border-blue-400'
                      : 'bg-white border-gray-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`text-3xl ${!achievement.unlocked && 'opacity-40 grayscale'}`}>
                      {achievement.icon}
                    </div>
                    <div className="flex-1">
                      <h3 className={`font-semibold mb-1 ${
                        achievement.unlocked ? 'text-gray-900' : 'text-gray-500'
                      }`}>
                        {achievement.title}
                      </h3>
                      <p className={`text-xs mb-2 ${
                        achievement.unlocked ? 'text-gray-700' : 'text-gray-500'
                      }`}>
                        {achievement.description}
                      </p>
                      {achievement.unlocked ? (
                        <span className="text-xs text-blue-600 font-medium">
                          Unlocked {achievement.date}
                        </span>
                      ) : (
                        <div>
                          <div className="w-full border-2 border-gray-300 h-2 mb-1">
                            <div
                              className="bg-blue-400 h-full"
                              style={{ width: `${achievement.progress}%` }}
                            ></div>
                          </div>
                          <span className="text-xs text-gray-500">{achievement.progress}% complete</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* AI Insights */}
      <div className="bg-blue-50 border-2 border-blue-300 p-6">
        <div className="flex items-start gap-4">
          <div className="p-3 border-2 border-blue-500">
            <TrendingUp className="w-6 h-6 text-blue-500" />
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">AI Learning Insights</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-medium text-gray-900 mb-1">Your Strengths</h3>
                <ul className="text-sm text-gray-700 space-y-1">
                  <li>• Consistent daily learning habit</li>
                  <li>• Strong comprehension of safety concepts</li>
                  <li>• High engagement with practice exercises</li>
                </ul>
              </div>
              <div>
                <h3 className="font-medium text-gray-900 mb-1">Recommendations</h3>
                <ul className="text-sm text-gray-700 space-y-1">
                  <li>• Try intermediate-level courses</li>
                  <li>• Review email safety module for mastery</li>
                  <li>• Explore social media basics next</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}