// Everything the page says about you lives here. Edit this file, refresh, done.
window.CONTENT = {

  projects: [
    { art: 'timetable', name: 'Timetable Scheduling System', years: '2024 to 2025', fill: '#f7a41d', ink: '#141c3a',
      line: 'Conflict-free class timetables, generated automatically.',
      points: [
        'A genetic algorithm in Python builds class schedules from faculty, room and subject constraints.',
        'Scheduling rules are encoded in the engine, so nobody has to juggle them by hand.'
      ],
      result: '',            // add a measured result here, for example: '40% fewer clashes over 50 tests'
      tech: 'Python, genetic algorithm, constraint satisfaction' },
    { art: 'matrix', name: 'Product Recommendation System', years: '2024 to 2025', fill: '#e23d2e', ink: '#ffffff',
      line: 'Suggests products from how people browse, buy and rate.',
      points: [
        'Collaborative filtering in Python finds products that similar users liked.',
        'Features come from purchase history, ratings and browsing patterns, checked against a popularity baseline.'
      ],
      result: '',
      tech: 'Python, scikit-learn, pandas, NumPy' },
    { art: 'tokens', name: 'Mental Health Predictor', years: '2024 to 2025', fill: '#ffffff', ink: '#141c3a',
      line: 'Reads survey text and estimates a risk category.',
      points: [
        'Text is tokenised, stripped of stop words and turned into TF-IDF features or embeddings.',
        'A trained model sorts each response into categories such as stress, anxiety and depression, scored on precision, recall and F1.'
      ],
      result: '',
      tech: 'Python, NLTK, TensorFlow, PyTorch' },
    { art: 'chat', name: 'Rule-Based Chatbot', years: '2024 to 2025', fill: '#1d4fd7', ink: '#ffffff',
      line: 'Answers domain questions with no training data.',
      points: [
        'Pattern matching and decision logic in Python pick the reply.',
        'A hand-built knowledge base of rules and intents covers the common questions.'
      ],
      result: '',
      tech: 'Python, pattern matching, rule-based systems' }
  ],

  layers: [   // top of the machine first
    { name: 'Timetable', text: 'What comes out: classes with no clashes.' },
    { name: 'Neural network', text: 'Predicts how full each classroom will be.' },
    { name: 'Genetic algorithm', text: 'Breeds schedules and keeps the fittest.' },
    { name: 'Constraints', text: 'What goes in: faculty, rooms and subjects.' }
  ],

  stacks: [
    { name: 'Backend', items: ['Python', 'Flask', 'FastAPI', 'PHP', 'SQL', 'C', 'C++'], bg: '#1d4fd7', fg: '#ffffff', bottle: '#f7a41d', cap: '#ffffff', label: '#ffffff', ink: '#141c3a' },
    { name: 'Frontend', items: ['React', 'JavaScript', 'Tailwind CSS', 'Bootstrap', 'HTML', 'CSS'], bg: '#f7a41d', fg: '#141c3a', bottle: '#e23d2e', cap: '#141c3a', label: '#ffffff', ink: '#141c3a' },
    { name: 'Machine learning', items: ['TensorFlow', 'PyTorch', 'Keras', 'scikit-learn', 'pandas', 'NumPy', 'OpenCV'], bg: '#e23d2e', fg: '#ffffff', bottle: '#141c3a', cap: '#f7a41d', label: '#f7a41d', ink: '#141c3a' },
    { name: 'Databases', items: ['MySQL', 'Firebase', 'Supabase'], bg: '#6b1f5c', fg: '#ffffff', bottle: '#a9d3f5', cap: '#e23d2e', label: '#ffffff', ink: '#6b1f5c' },
    { name: 'Everyday tools', items: ['Git', 'GitHub', 'VS Code', 'Claude Code', 'Cursor', 'Windsurf', 'Anaconda'], bg: '#a9d3f5', fg: '#141c3a', bottle: '#1d4fd7', cap: '#e23d2e', label: '#ffffff', ink: '#1d4fd7' }
  ],

  proof: [
    { name: 'Smart India Hackathon, finalist', when: '2025', big: 'SIH', note: 'Finalist, about the top 1% of teams' },
    { name: 'Impacthon, finalist', when: '2025 to 26', big: 'Impacthon', note: 'Finalist, university hackathon' },
    { name: 'Quantum computing', when: 'Jan 2026', big: 'Quantum', note: 'Principles, algorithms, application' },
    { name: 'Python for data science, NPTEL', when: 'Jul 2025', big: 'Python', note: 'For data science, NPTEL SWAYAM' },
    { name: 'AWS fundamentals', when: 'Feb 2025', big: 'AWS', note: 'Fundamentals' },
    { name: 'Machine learning with Python', when: 'Feb 2024', big: 'ML', note: 'Machine learning with Python' }
  ],

  road: [
    { when: '2024', what: 'Computer science degree begins', more: 'Vidush Somany Institute, KSV University' },
    { when: '2025', what: 'AWS and Python certified', more: 'February and July' },
    { when: '2025', what: 'Smart India Hackathon finalist', more: 'Smart classroom and timetable system' },
    { when: '2025-26', what: 'Impacthon finalist', more: 'Chatbot with intents and context' },
    { when: '2026', what: 'Quantum computing certified', more: 'January' },
    { when: '2027', what: 'Graduation ahead', more: 'BE, data science specialisation' }
  ],

  // Your own pictures for the tunnel and the spiral, for example ['photos/sih.jpg', 'photos/team.jpg'].
  // Pictures from files need a web server, so preview with: npm run dev
  photos: [],

  links: [
    { text: 'tusharsurani55@gmail.com', href: 'mailto:tusharsurani55@gmail.com' },
    { text: 'LinkedIn', href: 'https://www.linkedin.com/in/tushar-surani' },
    { text: 'GitHub', href: 'https://github.com/tusharsurani' },
    { text: 'tusharsurani.me', href: 'https://tusharsurani.me' }
  ],
  chips: ['Python', 'SQL', 'pandas', 'TensorFlow', 'React', 'English', 'Hindi', 'Gujarati']
};
