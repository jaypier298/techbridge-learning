import { useState } from 'react';
import { ChevronLeft, ChevronRight, CheckCircle, Circle, Play, BookOpen, Lightbulb, Shield } from 'lucide-react';

interface LearningModuleProps {
  moduleId: string | null;
}

export function LearningModule({ moduleId }: LearningModuleProps) {
  const [currentStep, setCurrentStep] = useState(0);

  const lessons = [
    {
      id: 1,
      title: 'What is Email?',
      type: 'lesson',
      completed: true,
      content: 'Email is a way to send messages electronically over the internet...'
    },
    {
      id: 2,
      title: 'Opening Your Email App',
      type: 'lesson',
      completed: true,
      content: 'Let\'s learn how to open and navigate your email application...'
    },
    {
      id: 3,
      title: 'Writing Your First Email',
      type: 'practice',
      completed: false,
      content: 'Now it\'s time to practice! Try writing a simple email...'
    },
    {
      id: 4,
      title: 'Safety Tips for Email',
      type: 'safety',
      completed: false,
      content: 'Important safety tips to protect yourself from scams...'
    },
    {
      id: 5,
      title: 'Quiz: Email Basics',
      type: 'quiz',
      completed: false,
      content: 'Test your knowledge with this short quiz...'
    }
  ];

  const currentLesson = lessons[currentStep];

  return (
    <div className="h-full flex">
      {/* Lesson Sidebar */}
      <div className="w-80 bg-white border-r-2 border-blue-200 flex flex-col">
        <div className="p-6 border-b-2 border-blue-200">
          <button className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-4">
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Courses</span>
          </button>
          <h2 className="text-xl font-semibold text-gray-900">Navigating Email Apps</h2>
          <p className="text-sm text-gray-600 mt-1">5 lessons • 25 min</p>
          <div className="mt-4">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-gray-600">Overall Progress</span>
              <span className="text-gray-900 font-medium">40%</span>
            </div>
            <div className="w-full border-2 border-gray-300 h-4">
              <div className="bg-blue-400 h-full" style={{ width: '40%' }}></div>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <div className="space-y-2">
            {lessons.map((lesson, index) => {
              const icons = {
                lesson: BookOpen,
                practice: Play,
                safety: Shield,
                quiz: Lightbulb
              };
              const Icon = icons[lesson.type as keyof typeof icons];

              return (
                <button
                  key={lesson.id}
                  onClick={() => setCurrentStep(index)}
                  className={`w-full flex items-start gap-3 p-4 border-2 text-left transition-colors ${
                    currentStep === index
                      ? 'bg-blue-50 border-blue-500'
                      : 'bg-white border-gray-300 hover:border-blue-300'
                  }`}
                >
                  <div className="flex-shrink-0 mt-1">
                    {lesson.completed ? (
                      <CheckCircle className="w-5 h-5 text-blue-500" />
                    ) : (
                      <Circle className="w-5 h-5 text-gray-300" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Icon className="w-4 h-4 text-gray-500" />
                      <span className="text-xs text-gray-500 capitalize">{lesson.type}</span>
                    </div>
                    <p className={`text-sm font-medium ${
                      currentStep === index ? 'text-blue-700' : 'text-gray-900'
                    }`}>
                      {lesson.title}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col bg-white">
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-3xl mx-auto">
            {/* Lesson Header */}
            <div className="mb-6">
              <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                <BookOpen className="w-4 h-4" />
                <span className="capitalize">{currentLesson.type}</span>
                <span>•</span>
                <span>Lesson {currentStep + 1} of {lessons.length}</span>
              </div>
              <h1 className="text-3xl font-bold text-gray-900">{currentLesson.title}</h1>
            </div>

            {/* AI Personalized Tip */}
            <div className="bg-blue-50 border-2 border-blue-300 p-5 mb-6">
              <div className="flex items-start gap-3">
                <div className="p-2 border-2 border-blue-500">
                  <Lightbulb className="w-5 h-5 text-blue-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">AI Learning Tip</h3>
                  <p className="text-sm text-gray-700">
                    Based on your learning style, we're presenting this information in a step-by-step format. 
                    Take your time and don't hesitate to re-watch any section.
                  </p>
                </div>
              </div>
            </div>

            {/* Lesson Content */}
            <div className="bg-white border-2 border-gray-300 p-8 mb-6">
              {currentLesson.type === 'practice' ? (
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">Interactive Practice</h2>
                  <div className="bg-white border-2 border-dashed border-gray-400 p-12 mb-6">
                    <div className="text-center">
                      <Play className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600 mb-4">Practice environment will load here</p>
                      <button className="px-6 py-3 border-2 border-blue-500 bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors">
                        Start Practice Session
                      </button>
                    </div>
                  </div>
                  <div className="bg-white border-2 border-blue-300 p-4">
                    <p className="text-sm text-gray-700">
                      <strong>Safe Practice Mode:</strong> This is a protected environment where you can practice without risk. 
                      Any actions you take here won't affect your real email account.
                    </p>
                  </div>
                </div>
              ) : currentLesson.type === 'safety' ? (
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">Safety First</h2>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3 p-4 bg-white border-2 border-blue-300">
                      <Shield className="w-6 h-6 text-blue-500 flex-shrink-0 mt-1" />
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-1">Never share personal information</h3>
                        <p className="text-sm text-gray-700">
                          Legitimate companies will never ask for passwords, social security numbers, or banking information via email.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-4 bg-white border-2 border-blue-300">
                      <Shield className="w-6 h-6 text-blue-500 flex-shrink-0 mt-1" />
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-1">Check sender addresses carefully</h3>
                        <p className="text-sm text-gray-700">
                          Scammers often use email addresses that look similar to real ones. Always verify the sender.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-4 bg-white border-2 border-blue-300">
                      <Shield className="w-6 h-6 text-blue-500 flex-shrink-0 mt-1" />
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-1">Be cautious with links</h3>
                        <p className="text-sm text-gray-700">
                          Hover over links to see where they really lead before clicking. When in doubt, don't click.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="prose max-w-none">
                    <p className="text-lg text-gray-700 leading-relaxed mb-6">
                      {currentLesson.content}
                    </p>
                    <div className="bg-white border-2 border-gray-300 p-6 mb-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">Key Points:</h3>
                      <ul className="space-y-2 text-gray-700">
                        <li className="flex items-start gap-2">
                          <CheckCircle className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                          <span>Email allows you to send messages instantly to anyone with an email address</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                          <span>You can attach photos, documents, and other files to your emails</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                          <span>Email is available on computers, tablets, and smartphones</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* AI Adaptive Feedback */}
            {currentStep > 0 && (
              <div className="bg-blue-50 border-2 border-blue-300 p-5 mb-6">
                <h3 className="font-semibold text-gray-900 mb-2">Great Progress!</h3>
                <p className="text-sm text-gray-700">
                  You're understanding the material well. The AI has noticed you grasp visual examples quickly, 
                  so we'll include more diagrams in upcoming lessons.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Footer */}
        <div className="bg-white border-t-2 border-blue-200 p-6">
          <div className="max-w-3xl mx-auto flex items-center justify-between">
            <button
              onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
              disabled={currentStep === 0}
              className="flex items-center gap-2 px-6 py-3 border-2 border-gray-300 hover:border-blue-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-5 h-5" />
              <span>Previous</span>
            </button>

            <div className="flex gap-2">
              {lessons.map((_, index) => (
                <div
                  key={index}
                  className={`w-3 h-3 border-2 ${
                    index === currentStep ? 'bg-blue-500 border-blue-500' : 'border-gray-300'
                  }`}
                />
              ))}
            </div>

            <button
              onClick={() => setCurrentStep(Math.min(lessons.length - 1, currentStep + 1))}
              disabled={currentStep === lessons.length - 1}
              className="flex items-center gap-2 px-6 py-3 border-2 border-blue-500 bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>{currentStep === lessons.length - 1 ? 'Complete' : 'Next'}</span>
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}