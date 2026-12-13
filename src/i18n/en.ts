const en = {
  common: {
    appName: 'VIBESTEM',
    tagline: 'Explore. Experiment. Understand. Engineer.',
    loading: 'Loading...',
    error: 'Something went wrong',
    retry: 'Retry',
    save: 'Save',
    cancel: 'Cancel',
    signOut: 'Sign out',
    signIn: 'Sign in',
    startExploring: 'Start Exploring',
    discover: 'Discover VIBESTEM',
    comingSoon: 'Coming soon',
    learnMore: 'Learn more'
  },
  nav: { home: 'Home', about: 'About', learning: 'Learning', engineering: 'Engineering' },
  landing: {
    heroTitle: "Science Isn't Meant to Be Memorized. It's Meant to Be Explored.",
    heroSubtitle: 'Discover mathematics, physics and engineering through interactive experiments, visual explanations and hands-on scientific exploration.',
    featuresTitle: 'Built for curious minds',
    featuresSubtitle: 'Every tool on VIBESTEM is designed to help you see, test and understand science.',
    featureLabs: 'Interactive science laboratories',
    featureMath: 'Visual mathematics',
    featurePhysics: 'Physics experiments',
    featureEngineering: 'Engineering Academy',
    featurePractice: 'Intelligent practice',
    featureGames: 'Educational games',
    subjectsTitle: 'Three worlds of science, one platform',
    subjectMath: 'Mathematics',
    subjectPhysics: 'Physics',
    subjectEngineering: 'Engineering',
    labTitle: 'A laboratory that lives in your browser',
    labSubtitle: 'Upcoming interactive experiments will let you adjust parameters, watch results and discover principles.',
    labItem1: 'Projectile motion simulator',
    labItem2: 'Circuit builder',
    labItem3: 'Function visualizer',
    labItem4: 'Wave interference lab',
    whyTitle: 'Why VIBESTEM',
    whySubtitle: 'We believe understanding comes from doing.',
    why1Title: 'Visualize', why1Desc: 'See abstract ideas become concrete shapes and motion.',
    why2Title: 'Experiment', why2Desc: 'Change variables and observe what really happens.',
    why3Title: 'Discover', why3Desc: 'Find patterns that textbooks only describe.',
    why4Title: 'Understand', why4Desc: 'Build real intuition, not just memorized formulas.',
    footerAbout: 'About', footerPrivacy: 'Privacy Policy',
    footerTerms: 'Terms of Service', footerContact: 'Contact',
    footerRights: 'All rights reserved.',
    authTitle: 'Continue with Google',
    authSubtitle: 'Create your free VIBESTEM account in seconds.',
    authGoogle: 'Continue with Google',
    authError: 'Could not sign in. Please try again.',
    authUnconfigured: 'Authentication is not configured yet. Please add your Supabase credentials to .env.local.'
  },
  about: {
    title: 'About VIBESTEM',
    p1: 'VIBESTEM is a premium STEM learning platform built for teenagers in grades 8-11.',
    p2: 'Our mission is to make mathematics, physics and engineering feel alive through interactive experiments, visual explanations and hands-on exploration.',
    p3: 'We believe students learn best when they can see, test and discover scientific ideas for themselves.'
  },
  privacy: {
    title: 'Privacy Policy',
    p1: 'VIBESTEM respects your privacy. We collect only the information needed to run your account and personalize your learning.',
    p2: 'We never sell your data. Your activity data stays private to your account.'
  },
  terms: {
    title: 'Terms of Service',
    p1: 'By using VIBESTEM you agree to use the platform respectfully and for educational purposes.',
    p2: 'The service is provided as-is. We continuously improve the platform based on student feedback.'
  },
  contact: { title: 'Contact', p1: 'Questions, ideas or feedback? Reach us at:', email: 'hello@vibestem.org' },
  sidebar: {
    dashboard: 'Dashboard', learning: 'Learning', practice: 'Practice',
    games: 'Games', profile: 'Profile', settings: 'Settings', help: 'Help & Support'
  },
  dashboard: {
    welcome: 'Welcome back', welcomeNew: 'Welcome', date: 'Today',
    continueTitle: 'Continue learning',
    continueEmpty: "You haven't started any lessons yet. Pick a subject below to begin.",
    statsLessons: 'Completed lessons', statsPractice: 'Practice questions',
    statsStreak: 'Day streak', statsTime: 'Learning time',
    activityTitle: 'This week',
    activityEmpty: 'Your weekly activity will appear here once you start learning.',
    achievementsTitle: 'Achievements',
    achievementsEmpty: 'Complete lessons and practice to earn your first achievements.',
    nextTitle: 'Recommended next steps',
    next1: 'Explore the Mathematics subject',
    next2: 'Try your first practice session',
    next3: 'Customize your profile'
  },
  learning: {
    title: 'Learning',
    subtitle: 'Your personalized learning journey is being prepared.',
    body: 'Structured lessons, visual explanations and interactive experiments for Mathematics, Physics and Engineering will be available here in an upcoming release.'
  },
  practice: {
    title: 'Practice',
    subtitle: 'Intelligent practice is coming soon.',
    body: 'Adaptive question banks, instant feedback and progress tracking will help you master every topic.'
  },
  games: {
    title: 'Games',
    subtitle: 'Educational games are on the way.',
    body: 'Carefully designed scientific games will turn challenging concepts into engaging challenges.'
  },
  profile: {
    title: 'Profile', name: 'Display name', email: 'Email',
    language: 'Preferred language', memberSince: 'Member since', saved: 'Profile updated'
  },
  settings: {
    title: 'Settings', languageTitle: 'Language',
    themeTitle: 'Theme', themeDesc: 'VIBESTEM currently uses a single optimized dark theme.',
    accountTitle: 'Account', signOutDesc: 'Sign out of your VIBESTEM account on this device.',
    deleteTitle: 'Delete account',
    deleteDesc: 'To delete your account and all data, contact support.',
    contactSupport: 'Contact support'
  },
  help: {
    title: 'Help & Support',
    p1: 'Need help using VIBESTEM? Have a question or found a bug?',
    p2: 'Email us and we will respond as soon as possible.'
  }
} as const;
export default en;