import { useState } from 'react';
import { MessageCircle, X, Send, Sparkles } from 'lucide-react';

export function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    {
      id: '1',
      type: 'ai' as const,
      content: 'Hi Margaret! I\'m your AI learning assistant. How can I help you today?',
      timestamp: new Date()
    }
  ]);

  const suggestedQuestions = [
    'How do I spot a phishing email?',
    'What course should I take next?',
    'Can you explain what AI is?',
    'I need help with my current lesson'
  ];

  const handleSendMessage = () => {
    if (!message.trim()) return;

    // Add user message
    const userMessage = {
      id: Date.now().toString(),
      type: 'user' as const,
      content: message,
      timestamp: new Date()
    };

    // Simulate AI response
    const aiResponse = {
      id: (Date.now() + 1).toString(),
      type: 'ai' as const,
      content: 'I understand you\'re asking about "' + message + '". Let me help you with that. Based on your learning history, I recommend starting with the basics...',
      timestamp: new Date()
    };

    setMessages([...messages, userMessage, aiResponse]);
    setMessage('');
  };

  return (
    <>
      {/* Floating Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 p-4 border-2 border-blue-500 bg-blue-50 text-blue-700 hover:bg-blue-100 transition-all"
          aria-label="Open AI Assistant"
        >
          <MessageCircle className="w-6 h-6" />
        </button>
      )}

      {/* Chat Panel */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 w-96 h-[600px] bg-white border-2 border-blue-400 flex flex-col">
          {/* Header */}
          <div className="p-4 border-b-2 border-blue-400 bg-blue-50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-blue-700">
                <div className="p-2 border-2 border-blue-500">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold">AI Learning Assistant</h3>
                  <p className="text-xs text-blue-600">Always here to help</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-blue-100 transition-colors text-blue-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] border-2 px-4 py-3 ${
                    msg.type === 'user'
                      ? 'border-blue-500 bg-blue-50 text-blue-900'
                      : 'border-gray-300 bg-white text-gray-900'
                  }`}
                >
                  <p className="text-sm">{msg.content}</p>
                </div>
              </div>
            ))}

            {/* Suggested Questions */}
            {messages.length <= 1 && (
              <div className="space-y-2">
                <p className="text-xs text-gray-500 px-1">Suggested questions:</p>
                {suggestedQuestions.map((question, index) => (
                  <button
                    key={index}
                    onClick={() => setMessage(question)}
                    className="w-full text-left px-4 py-2 text-sm border-2 border-blue-300 bg-blue-50 hover:bg-blue-100 text-blue-700 transition-colors"
                  >
                    {question}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Input */}
          <div className="p-4 border-t-2 border-blue-400">
            <div className="flex gap-2">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Ask me anything..."
                className="flex-1 px-4 py-3 border-2 border-gray-300 focus:outline-none focus:border-blue-500"
              />
              <button
                onClick={handleSendMessage}
                className="p-3 border-2 border-blue-500 bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                aria-label="Send message"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2 text-center">
              AI responses are personalized to your learning journey
            </p>
          </div>
        </div>
      )}
    </>
  );
}