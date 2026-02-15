// TechBridge content data - Video lessons, quizzes, and learning paths
// Covers: AI, home technology, workplace efficiency, online mail/shopping, social media, cybersecurity

import { Mail, Shield, BookOpen, ShoppingBag, MessageSquare, Smartphone, Wifi, Briefcase, Brain, Users, Lock, Video, Monitor, Cloud } from 'lucide-react';

export interface VideoLesson {
  id: string;
  title: string;
  description: string;
  duration: string;
  thumbnail: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  topic: string;
  category: 'email' | 'safety' | 'communication' | 'shopping' | 'ai' | 'home-tech' | 'workplace' | 'social-media';
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface Quiz {
  id: string;
  title: string;
  questions: QuizQuestion[];
  skillId: string;
  category: string;
}

export interface Skill {
  id: string;
  title: string;
  icon: any;
  category: string;
  description: string;
  videoIds: string[];
  quizId: string;
}

// Video Lessons - Comprehensive coverage of all topics
export const videoLessons: VideoLesson[] = [
  // Email & Communication
  {
    id: 'email-basics',
    title: 'Email Basics: Step by Step',
    description: 'Learn how to send, receive, and organize your emails with confidence',
    duration: '8:45',
    thumbnail: 'https://images.unsplash.com/photo-1596526131083-e8c633c948d2?w=800',
    difficulty: 'beginner',
    topic: 'Email',
    category: 'email',
  },
  {
    id: 'email-safety',
    title: 'Spotting Email Scams',
    description: 'Protect yourself from phishing emails and online fraud',
    duration: '12:30',
    thumbnail: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=800',
    difficulty: 'beginner',
    topic: 'Safety',
    category: 'safety',
  },
  {
    id: 'video-calls',
    title: 'Using Video Calls',
    description: 'Stay connected with family and friends using Zoom, FaceTime, and more',
    duration: '10:15',
    thumbnail: 'https://images.unsplash.com/photo-1588196749597-9ff075ee6b5b?w=800',
    difficulty: 'beginner',
    topic: 'Communication',
    category: 'communication',
  },

  // Online Shopping
  {
    id: 'online-shopping',
    title: 'Online Shopping Made Easy',
    description: 'Shop safely and confidently on Amazon, Walmart, and other sites',
    duration: '15:20',
    thumbnail: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800',
    difficulty: 'intermediate',
    topic: 'Shopping',
    category: 'shopping',
  },
  {
    id: 'secure-payments',
    title: 'Secure Online Payments',
    description: 'Understand credit cards, PayPal, and keeping your money safe online',
    duration: '11:00',
    thumbnail: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=800',
    difficulty: 'intermediate',
    topic: 'Safety',
    category: 'shopping',
  },

  // AI & Technology Understanding
  {
    id: 'ai-introduction',
    title: 'What is Artificial Intelligence?',
    description: 'A simple explanation of AI and how it affects your daily life',
    duration: '14:00',
    thumbnail: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800',
    difficulty: 'beginner',
    topic: 'AI',
    category: 'ai',
  },
  {
    id: 'chatgpt-basics',
    title: 'Using ChatGPT and AI Assistants',
    description: 'Learn to use AI assistants for writing, questions, and daily tasks',
    duration: '16:30',
    thumbnail: 'https://images.unsplash.com/photo-1684163171649-fa7cb08377ea?w=800',
    difficulty: 'intermediate',
    topic: 'AI',
    category: 'ai',
  },
  {
    id: 'ai-safety',
    title: 'Staying Safe with AI',
    description: 'Understanding AI limitations and protecting your privacy',
    duration: '10:45',
    thumbnail: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=800',
    difficulty: 'intermediate',
    topic: 'Safety',
    category: 'ai',
  },

  // Home Technology
  {
    id: 'smartphone-basics',
    title: 'Smartphone Basics',
    description: 'Master your iPhone or Android phone with confidence',
    duration: '18:00',
    thumbnail: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800',
    difficulty: 'beginner',
    topic: 'Devices',
    category: 'home-tech',
  },
  {
    id: 'smart-home',
    title: 'Smart Home Devices',
    description: 'Set up and use Alexa, Google Home, smart lights, and thermostats',
    duration: '13:15',
    thumbnail: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800',
    difficulty: 'intermediate',
    topic: 'Home Tech',
    category: 'home-tech',
  },
  {
    id: 'wifi-troubleshooting',
    title: 'WiFi and Internet Basics',
    description: 'Understand your home network and fix common connection problems',
    duration: '9:30',
    thumbnail: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=800',
    difficulty: 'beginner',
    topic: 'Home Tech',
    category: 'home-tech',
  },

  // Workplace Efficiency
  {
    id: 'google-docs',
    title: 'Google Docs & Sheets',
    description: 'Create documents and spreadsheets that you can access anywhere',
    duration: '14:45',
    thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800',
    difficulty: 'intermediate',
    topic: 'Workplace',
    category: 'workplace',
  },
  {
    id: 'zoom-meetings',
    title: 'Zoom Meetings for Work',
    description: 'Join and host professional video meetings with ease',
    duration: '11:20',
    thumbnail: 'https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=800',
    difficulty: 'beginner',
    topic: 'Workplace',
    category: 'workplace',
  },
  {
    id: 'cloud-storage',
    title: 'Cloud Storage Basics',
    description: 'Save and access your files from anywhere with Google Drive and Dropbox',
    duration: '10:00',
    thumbnail: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=800',
    difficulty: 'intermediate',
    topic: 'Workplace',
    category: 'workplace',
  },

  // Social Media
  {
    id: 'facebook-basics',
    title: 'Facebook for Beginners',
    description: 'Connect with family and friends safely on Facebook',
    duration: '12:00',
    thumbnail: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=800',
    difficulty: 'beginner',
    topic: 'Social Media',
    category: 'social-media',
  },
  {
    id: 'social-privacy',
    title: 'Social Media Privacy Settings',
    description: 'Protect your information and control who sees your posts',
    duration: '8:30',
    thumbnail: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800',
    difficulty: 'beginner',
    topic: 'Safety',
    category: 'social-media',
  },
  {
    id: 'youtube-navigation',
    title: 'Exploring YouTube',
    description: 'Find and watch videos, subscribe to channels, and stay safe',
    duration: '9:15',
    thumbnail: 'https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?w=800',
    difficulty: 'beginner',
    topic: 'Social Media',
    category: 'social-media',
  },

  // Advanced Security
  {
    id: 'password-security',
    title: 'Strong Passwords & Password Managers',
    description: 'Create secure passwords and never forget them again',
    duration: '11:45',
    thumbnail: 'https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=800',
    difficulty: 'intermediate',
    topic: 'Security',
    category: 'safety',
  },
  {
    id: 'scam-recognition',
    title: 'Recognizing Online Scams',
    description: 'Identify and avoid phone, email, and social media scams',
    duration: '15:00',
    thumbnail: 'https://images.unsplash.com/photo-1633265486064-086b219458ec?w=800',
    difficulty: 'beginner',
    topic: 'Security',
    category: 'safety',
  },
];

// Quizzes for each major topic
export const quizzes: Quiz[] = [
  {
    id: 'email-quiz',
    title: 'Email Basics Quiz',
    skillId: 'email-basics',
    category: 'email',
    questions: [
      {
        id: 'eq1',
        question: 'What button do you click to send an email?',
        options: ['Delete', 'Send', 'Reply', 'Forward'],
        correctAnswer: 1,
        explanation: 'The Send button delivers your email to the recipient.',
      },
      {
        id: 'eq2',
        question: 'What does CC mean in an email?',
        options: ['Cancel Copy', 'Carbon Copy', 'Create Copy', 'Clear Content'],
        correctAnswer: 1,
        explanation: 'CC (Carbon Copy) sends a copy of the email to additional recipients.',
      },
      {
        id: 'eq3',
        question: 'Where should you look for email attachments?',
        options: ['Subject line', 'Spam folder', 'Attachment icon or paperclip', 'Sent folder'],
        correctAnswer: 2,
        explanation: 'Attachments are indicated by a paperclip icon near the email.',
      },
      {
        id: 'eq4',
        question: 'What should you do before replying to an email?',
        options: ['Delete it', 'Read it carefully', 'Forward it', 'Print it'],
        correctAnswer: 1,
        explanation: 'Always read emails carefully to understand the message before responding.',
      },
      {
        id: 'eq5',
        question: 'How can you organize your emails?',
        options: ['By deleting everything', 'Using folders or labels', 'By printing them', 'By forwarding them'],
        correctAnswer: 1,
        explanation: 'Folders and labels help you organize emails by topic or importance.',
      },
    ],
  },
  {
    id: 'safety-quiz',
    title: 'Online Safety Quiz',
    skillId: 'online-safety',
    category: 'safety',
    questions: [
      {
        id: 'sq1',
        question: 'What is phishing?',
        options: [
          'A type of fish',
          'Fake emails or websites trying to steal your information',
          'A computer virus',
          'A social media platform',
        ],
        correctAnswer: 1,
        explanation: 'Phishing uses fake emails or websites to trick you into giving away personal information.',
      },
      {
        id: 'sq2',
        question: 'What should you do if an email asks for your password?',
        options: ['Reply with your password', 'Ignore and delete it', 'Click the link provided', 'Forward it to friends'],
        correctAnswer: 1,
        explanation: 'Legitimate companies never ask for passwords via email. Delete such emails.',
      },
      {
        id: 'sq3',
        question: 'What makes a strong password?',
        options: [
          'Your birthday',
          'The word "password"',
          'A mix of letters, numbers, and symbols',
          'Your pet\'s name',
        ],
        correctAnswer: 2,
        explanation: 'Strong passwords use a mix of uppercase, lowercase, numbers, and symbols.',
      },
      {
        id: 'sq4',
        question: 'How can you tell if a website is secure?',
        options: [
          'It has lots of pictures',
          'It has a padlock icon and "https" in the address',
          'It loads quickly',
          'It has bright colors',
        ],
        correctAnswer: 1,
        explanation: 'A padlock icon and "https://" indicate a secure, encrypted connection.',
      },
      {
        id: 'sq5',
        question: 'What should you do if you receive a suspicious phone call claiming to be from your bank?',
        options: [
          'Give them your account number',
          'Hang up and call your bank directly using the number on your card',
          'Press 1 to speak to an operator',
          'Give them your password to verify',
        ],
        correctAnswer: 1,
        explanation: 'Always hang up and call back using an official number you know is correct.',
      },
    ],
  },
  {
    id: 'ai-quiz',
    title: 'AI Basics Quiz',
    skillId: 'ai-basics',
    category: 'ai',
    questions: [
      {
        id: 'aq1',
        question: 'What does AI stand for?',
        options: ['Advanced Internet', 'Artificial Intelligence', 'Automatic Information', 'Applied Innovation'],
        correctAnswer: 1,
        explanation: 'AI stands for Artificial Intelligence - computer systems that can perform tasks that typically require human intelligence.',
      },
      {
        id: 'aq2',
        question: 'Which of these is an example of AI you might use every day?',
        options: ['A light switch', 'Voice assistants like Siri or Alexa', 'A paper calendar', 'A regular telephone'],
        correctAnswer: 1,
        explanation: 'Voice assistants use AI to understand your speech and respond to questions.',
      },
      {
        id: 'aq3',
        question: 'Can AI always give correct information?',
        options: [
          'Yes, AI is always right',
          'No, AI can make mistakes and should be verified',
          'Only if you pay for it',
          'Yes, because it\'s a computer',
        ],
        correctAnswer: 1,
        explanation: 'AI can make mistakes or have outdated information. Always verify important facts.',
      },
      {
        id: 'aq4',
        question: 'What is a chatbot?',
        options: [
          'A robot that makes tea',
          'A computer program that can have conversations',
          'A type of email',
          'A video game',
        ],
        correctAnswer: 1,
        explanation: 'Chatbots are AI programs designed to communicate through text or voice conversations.',
      },
      {
        id: 'aq5',
        question: 'What should you NOT share with AI assistants?',
        options: [
          'What the weather is like',
          'General questions',
          'Passwords and personal financial information',
          'Recipe requests',
        ],
        correctAnswer: 2,
        explanation: 'Never share passwords, bank details, or sensitive personal information with AI assistants.',
      },
    ],
  },
  {
    id: 'shopping-quiz',
    title: 'Online Shopping Quiz',
    skillId: 'online-shopping',
    category: 'shopping',
    questions: [
      {
        id: 'shq1',
        question: 'What should you check before buying something online?',
        options: [
          'Nothing, just click buy',
          'Reviews, price, and seller reputation',
          'Only the color',
          'The website\'s background color',
        ],
        correctAnswer: 1,
        explanation: 'Always check reviews, compare prices, and verify the seller is legitimate.',
      },
      {
        id: 'shq2',
        question: 'What is a secure way to pay online?',
        options: [
          'Sending cash in the mail',
          'Credit card or PayPal on secure sites',
          'Giving your bank account number via email',
          'Wire transfer to strangers',
        ],
        correctAnswer: 1,
        explanation: 'Credit cards and PayPal offer buyer protection on secure websites.',
      },
      {
        id: 'shq3',
        question: 'If a deal seems too good to be true, you should:',
        options: [
          'Buy it immediately before it sells out',
          'Be cautious - it might be a scam',
          'Share it with everyone',
          'Enter all your credit card details quickly',
        ],
        correctAnswer: 1,
        explanation: 'Extremely low prices often indicate scams. Research before purchasing.',
      },
      {
        id: 'shq4',
        question: 'What does a shopping cart do on a website?',
        options: [
          'Delivers your items',
          'Holds items you want to buy before checkout',
          'Gives you a discount',
          'Contacts customer service',
        ],
        correctAnswer: 1,
        explanation: 'A shopping cart holds your selected items until you\'re ready to purchase.',
      },
      {
        id: 'shq5',
        question: 'After making an online purchase, you should:',
        options: [
          'Forget about it',
          'Save the confirmation email and track your order',
          'Delete all emails',
          'Share the order number publicly',
        ],
        correctAnswer: 1,
        explanation: 'Keep confirmation emails for tracking orders and resolving any issues.',
      },
    ],
  },
];

// Skills that can be mastered
export const skills: Skill[] = [
  {
    id: 'email-master',
    title: 'Email Basics',
    icon: Mail,
    category: 'Communication',
    description: 'Send, receive, and organize emails confidently',
    videoIds: ['email-basics', 'email-safety'],
    quizId: 'email-quiz',
  },
  {
    id: 'online-safety',
    title: 'Online Safety',
    icon: Shield,
    category: 'Security',
    description: 'Protect yourself from scams and stay safe online',
    videoIds: ['email-safety', 'password-security', 'scam-recognition'],
    quizId: 'safety-quiz',
  },
  {
    id: 'ai-basics',
    title: 'AI & Technology',
    icon: Brain,
    category: 'Technology',
    description: 'Understand and use AI assistants effectively',
    videoIds: ['ai-introduction', 'chatgpt-basics', 'ai-safety'],
    quizId: 'ai-quiz',
  },
  {
    id: 'smart-shopper',
    title: 'Online Shopping',
    icon: ShoppingBag,
    category: 'Shopping',
    description: 'Shop safely and find the best deals online',
    videoIds: ['online-shopping', 'secure-payments'],
    quizId: 'shopping-quiz',
  },
  {
    id: 'video-communication',
    title: 'Video Calls',
    icon: Video,
    category: 'Communication',
    description: 'Connect with family and friends through video',
    videoIds: ['video-calls', 'zoom-meetings'],
    quizId: 'email-quiz', // Reusing for now
  },
  {
    id: 'social-media',
    title: 'Social Media',
    icon: Users,
    category: 'Social',
    description: 'Navigate Facebook, YouTube, and more safely',
    videoIds: ['facebook-basics', 'social-privacy', 'youtube-navigation'],
    quizId: 'safety-quiz',
  },
  {
    id: 'home-technology',
    title: 'Home Tech',
    icon: Wifi,
    category: 'Home',
    description: 'Master smartphones, smart home devices, and WiFi',
    videoIds: ['smartphone-basics', 'smart-home', 'wifi-troubleshooting'],
    quizId: 'ai-quiz',
  },
  {
    id: 'workplace-tools',
    title: 'Workplace Tools',
    icon: Briefcase,
    category: 'Productivity',
    description: 'Use Google Docs, Zoom, and cloud storage effectively',
    videoIds: ['google-docs', 'zoom-meetings', 'cloud-storage'],
    quizId: 'shopping-quiz',
  },
];

// Scam detection patterns
export const scamPatterns = {
  urgency: ['urgent', 'immediately', 'act now', 'limited time', 'expire', 'hurry', 'last chance'],
  threats: ['account suspended', 'legal action', 'arrest', 'irs', 'police', 'fbi', 'lawsuit'],
  money: ['won', 'lottery', 'inheritance', 'million', 'prize', 'free money', 'gift card'],
  personal: ['password', 'social security', 'bank account', 'credit card', 'verify your'],
  suspicious: ['click here', 'wire transfer', 'bitcoin', 'cryptocurrency', 'nigerian prince'],
};

export function analyzeForScam(text: string): { isLikelyScam: boolean; concerns: string[]; safetyTips: string[] } {
  const lowerText = text.toLowerCase();
  const concerns: string[] = [];
  const safetyTips: string[] = [];

  // Check for urgency language
  if (scamPatterns.urgency.some(word => lowerText.includes(word))) {
    concerns.push('Uses urgent language to pressure you into quick action');
    safetyTips.push('Legitimate companies give you time to make decisions');
  }

  // Check for threats
  if (scamPatterns.threats.some(word => lowerText.includes(word))) {
    concerns.push('Contains threatening language about legal or account issues');
    safetyTips.push('Real authorities contact you by mail, not email or phone');
  }

  // Check for money/prize claims
  if (scamPatterns.money.some(word => lowerText.includes(word))) {
    concerns.push('Mentions unexpected money, prizes, or winnings');
    safetyTips.push('You cannot win a lottery or prize you never entered');
  }

  // Check for personal info requests
  if (scamPatterns.personal.some(word => lowerText.includes(word))) {
    concerns.push('Asks for personal or financial information');
    safetyTips.push('Never share passwords or bank details via email or phone');
  }

  // Check for other suspicious patterns
  if (scamPatterns.suspicious.some(word => lowerText.includes(word))) {
    concerns.push('Contains suspicious phrases commonly used in scams');
    safetyTips.push('When in doubt, contact the company directly using their official website');
  }

  const isLikelyScam = concerns.length >= 2;

  if (concerns.length === 0) {
    safetyTips.push('This message doesn\'t show obvious scam signs, but always stay cautious');
    safetyTips.push('If something feels wrong, trust your instincts and verify independently');
  }

  return { isLikelyScam, concerns, safetyTips };
}

// AI Response templates for common questions
export const aiResponses: Record<string, string> = {
  'email': `Great question about email! Here's what you need to know:

**Sending an email is simple:**
1. Click "Compose" or "New Email"
2. Type the recipient's email address
3. Add a subject line (what the email is about)
4. Write your message
5. Click "Send"

**Stay safe:**
- Never click links from unknown senders
- Don't share passwords via email
- Delete suspicious emails

Would you like me to explain any part in more detail?`,

  'ai': `**What is AI (Artificial Intelligence)?**

AI is like having a very smart helper that can:
- Answer questions (like me!)
- Understand speech (like Siri or Alexa)
- Recommend movies you might like
- Help you write emails

**Important to know:**
- AI isn't perfect and can make mistakes
- Never share personal information with AI
- AI learns from patterns but doesn't truly "think"

AI is designed to help make your life easier. Think of it as a powerful tool, like a calculator, but for more complex tasks.

What would you like to know more about?`,

  'scam': `**How to Spot a Scam:**

Look for these warning signs:
1. **Urgency** - "Act now!" or "Limited time!"
2. **Threats** - "Your account will be closed"
3. **Too good to be true** - Free money or prizes
4. **Requests for personal info** - Passwords, bank details
5. **Suspicious links** - Misspelled websites

**What to do:**
- Don't click links in suspicious emails
- Call companies directly using numbers from their official website
- Never send money to strangers
- When in doubt, ask someone you trust

You can paste any suspicious message here and I'll help you check if it's safe!`,

  'shopping': `**Online Shopping Tips:**

**Before you buy:**
- Check reviews from other buyers
- Compare prices on different websites
- Look for the padlock icon in your browser
- Only buy from trusted websites

**Staying safe:**
- Use credit cards (better protection than debit)
- Keep confirmation emails
- Never share your full credit card via email

**Common safe sites:**
- Amazon.com
- Walmart.com
- Target.com

Would you like specific tips for any website?`,

  'password': `**Creating Strong Passwords:**

A good password should be:
- At least 12 characters long
- Mix of uppercase and lowercase letters
- Include numbers and symbols (!@#$)
- Different for each account

**Example of a strong password:**
"Sunny$Beach2024!"

**Tip:** Use a password manager to remember them all safely. Popular options:
- Apple Keychain (free on iPhone/Mac)
- Google Password Manager (free)
- LastPass or 1Password

Never share your passwords with anyone, even people claiming to be from tech support!`,
};
