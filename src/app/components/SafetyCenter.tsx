import { Shield, AlertTriangle, CheckCircle, TrendingUp, Eye, Lock } from 'lucide-react';

export function SafetyCenter() {
  const recentAlerts = [
    {
      id: 1,
      type: 'warning',
      title: 'New Phishing Scam Detected',
      description: 'Scammers are impersonating Amazon customer service. Learn to identify fake emails.',
      date: '2 hours ago',
      status: 'active'
    },
    {
      id: 2,
      type: 'info',
      title: 'Password Update Reminder',
      description: 'It\'s been 90 days since you last updated your email password.',
      date: '1 day ago',
      status: 'pending'
    },
    {
      id: 3,
      type: 'success',
      title: 'Safety Module Completed',
      description: 'You completed "Identifying Email Scams" - great work!',
      date: '3 days ago',
      status: 'completed'
    }
  ];

  const safetyTips = [
    {
      icon: Lock,
      title: 'Use Strong Passwords',
      description: 'Combine letters, numbers, and symbols. Never reuse passwords across sites.'
    },
    {
      icon: Eye,
      title: 'Verify Before Clicking',
      description: 'Hover over links to see where they lead. If it looks suspicious, don\'t click.'
    },
    {
      icon: Shield,
      title: 'Enable Two-Factor Authentication',
      description: 'Add an extra layer of security to your important accounts.'
    }
  ];

  const scamExamples = [
    {
      title: 'Fake Bank Email',
      risk: 'High',
      redFlags: ['Urgent language', 'Requests for password', 'Suspicious sender address'],
      example: 'Your account will be closed unless you verify your information immediately!'
    },
    {
      title: 'Prize/Lottery Scam',
      risk: 'High',
      redFlags: ['You won something you didn\'t enter', 'Asks for payment first', 'Too good to be true'],
      example: 'Congratulations! You\'ve won $1,000,000. Send $500 for processing fees.'
    },
    {
      title: 'Tech Support Scam',
      risk: 'Medium',
      redFlags: ['Unsolicited contact', 'Claims your computer has virus', 'Pressure to act now'],
      example: 'We detected a virus on your computer. Click here to fix it immediately!'
    }
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Safety Center</h1>
        <p className="text-lg text-gray-600">Stay safe online with AI-powered protection and guidance</p>
      </div>

      {/* Safety Score */}
      <div className="bg-blue-50 border-2 border-blue-300 p-6 mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-4 border-2 border-blue-500">
              <Shield className="w-8 h-8 text-blue-500" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Safety Score: 85/100</h2>
              <p className="text-gray-700">Good! You're practicing safe online habits.</p>
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-2 text-blue-600 mb-1">
              <TrendingUp className="w-5 h-5" />
              <span className="text-sm font-medium">+5 this week</span>
            </div>
            <p className="text-sm text-gray-600">Complete safety modules to improve</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Recent Alerts */}
        <div className="lg:col-span-2">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Recent Alerts</h2>
          <div className="space-y-4">
            {recentAlerts.map((alert) => (
              <div
                key={alert.id}
                className="bg-white border-2 border-blue-300 p-5"
              >
                <div className="flex items-start gap-4">
                  <div className="p-2 border-2 border-blue-400">
                    {alert.type === 'warning' && <AlertTriangle className="w-5 h-5 text-blue-500" />}
                    {alert.type === 'success' && <CheckCircle className="w-5 h-5 text-blue-500" />}
                    {alert.type === 'info' && <Shield className="w-5 h-5 text-blue-500" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-gray-900">{alert.title}</h3>
                      <span className="text-xs text-gray-500">{alert.date}</span>
                    </div>
                    <p className="text-sm text-gray-700 mb-3">{alert.description}</p>
                    {alert.status === 'active' && (
                      <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                        Learn More →
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Common Scams */}
          <div className="mt-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">Common Scams to Watch For</h2>
            <div className="space-y-4">
              {scamExamples.map((scam, index) => (
                <div key={index} className="bg-white border-2 border-gray-300 p-5">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-semibold text-gray-900">{scam.title}</h3>
                    <span className="px-3 py-1 border-2 border-blue-400 text-blue-700 text-xs font-medium">
                      {scam.risk} Risk
                    </span>
                  </div>
                  <div className="bg-white border-2 border-gray-300 p-3 mb-3 italic text-sm text-gray-700">
                    "{scam.example}"
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 mb-2">Red Flags:</p>
                    <div className="flex flex-wrap gap-2">
                      {scam.redFlags.map((flag, idx) => (
                        <span key={idx} className="px-3 py-1 bg-blue-50 border border-blue-300 text-blue-700 text-xs">
                          {flag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Tips */}
          <div className="bg-white border-2 border-gray-300 p-5">
            <h3 className="font-semibold text-gray-900 mb-4">Safety Tips</h3>
            <div className="space-y-4">
              {safetyTips.map((tip, index) => {
                const Icon = tip.icon;
                return (
                  <div key={index} className="flex items-start gap-3">
                    <div className="p-2 border-2 border-blue-400 flex-shrink-0">
                      <Icon className="w-4 h-4 text-blue-500" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-gray-900 mb-1">{tip.title}</h4>
                      <p className="text-xs text-gray-600">{tip.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* AI Protection Status */}
          <div className="bg-blue-50 border-2 border-blue-400 p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 border-2 border-blue-500">
                <Shield className="w-6 h-6 text-blue-500" />
              </div>
              <h3 className="font-semibold text-gray-900">AI Protection Active</h3>
            </div>
            <p className="text-sm text-gray-700 mb-4">
              Our AI is continuously monitoring for new threats and scams targeting older adults.
            </p>
            <div className="space-y-2 text-sm text-gray-700">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-blue-500" />
                <span>Real-time threat detection</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-blue-500" />
                <span>Personalized safety alerts</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-blue-500" />
                <span>24/7 protection</span>
              </div>
            </div>
          </div>

          {/* Report Suspicious Activity */}
          <div className="bg-white border-2 border-gray-300 p-5">
            <h3 className="font-semibold text-gray-900 mb-3">Seen Something Suspicious?</h3>
            <p className="text-sm text-gray-600 mb-4">
              Report it to us and help protect the entire TechBridge community.
            </p>
            <button className="w-full px-4 py-2 border-2 border-blue-500 bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors">
              Report Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}