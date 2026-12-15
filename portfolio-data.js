export const PORTFOLIO_DATA = {
  profile: {
    name: 'Sugam Rauniyar',
    wordmark: ['PORTFOLIO'],
    roleLine: 'Computer Science Engineer | Full Stack Developer | AI Enthusiast',
    resumeIdentity: 'Full Stack Developer | AI & Machine Learning',
    location: 'Vellore, India',
    phone: '+91-7981413166',
    phoneHref: 'tel:+917981413166',
    email: 'sugamrauniyar3362@gmail.com',
    emailHref: 'mailto:sugamrauniyar3362@gmail.com',
    resumePath: './assets/Sugam_Rauniyar_Resume.pdf',
    resumeFilename: 'Sugam_Rauniyar_Resume.pdf',
    links: {
      github: 'https://github.com/Sugam-3362',
      githubDisplay: 'github.com/Sugam-3362',
      linkedin: 'https://www.linkedin.com/in/sugam-rauniyar',
      linkedinDisplay: 'linkedin.com/in/sugam-rauniyar',
    },
  },

  contactForm: {
    // Public Web3Forms access key for direct browser-to-Web3Forms email delivery.
    // On Vercel, set WEB3FORMS_ACCESS_KEY (or PUBLIC_WEB3FORMS_ACCESS_KEY) in Environment Variables
    // so `scripts/build-config.mjs` injects it at build time, or paste the key here directly.
    web3formsAccessKey: '',
  },

  hero: {
    headlineBoldLines: ['ENGINEERING', 'IDEAS INTO'],
    headlineLightLine: 'INTELLIGENT EXPERIENCES.',
    supportingText:
      'I build modern digital products, intelligent applications, and technology-driven solutions that solve real-world problems.',
    stampLabel: 'B.TECH',
    stampValue: '2023–27',
    floatingCards: [
      {
        variant: 'dark',
        value: '8.42',
        label: 'B.TECH CGPA',
        sub: 'VIT VELLORE',
      },
      {
        variant: 'accent',
        value: 'ALWAYS READY',
        label: 'TO WORK',
        sub: "LET'S CONNECT",
        href: '#contact',
      },
    ],
  },

  about: {
    kicker: '01 / ABOUT ME',
    headingBold: 'CRAFTING CLEAN,',
    headingLight: 'INTELLIGENT SOFTWARE.',
    summary:
      'Motivated final-year B.Tech Computer Science student at VIT Vellore (CGPA 8.42) with hands-on experience from two software internships in Full Stack and Python development. Skilled in React.js, Node.js, Express.js, MongoDB, and REST APIs, with strong foundations in Data Structures & Algorithms, OOP, and applied AI/ML.',
    closingNote:
      'Fast learner and reliable team collaborator who turns ideas into clean, user-focused software, seeking a Software Developer or Full Stack role.',
    pillars: [
      {
        tag: 'FULL STACK',
        title: 'End-to-End Web Architecture',
        detail: 'React.js, Vite, Tailwind CSS, Node.js, Express.js, MongoDB & JWT-secured REST APIs.',
      },
      {
        tag: 'AI / ML',
        title: 'Applied Intelligence & Scoring',
        detail: 'XGBoost, scikit-learn, pandas, NumPy, Generative AI & Speech Transcription APIs.',
      },
      {
        tag: 'CORE CS',
        title: 'Engineering Fundamentals',
        detail: 'Data Structures, Algorithms, OOP, DBMS, and Operating Systems.',
      },
    ],
  },

  experience: {
    kicker: '02 / EXPERIENCE',
    headingBold: 'INDUSTRY',
    headingLight: 'INTERNSHIPS.',
    items: [
      {
        role: 'Full Stack Developer Intern',
        company: 'Paaila Technologies',
        duration: 'May 2025 – Jun 2025',
        type: '4-Week Intensive Internship',
        responsibilities: [
          'Debugged code and enhanced website features, improving stability during a 4-week intensive internship.',
          'Delivered webpage and website development tasks in collaboration with a professional development team.',
        ],
      },
      {
        role: 'Python Developer Intern',
        company: 'Brand Builder',
        duration: 'Jun 2025 – Jul 2025',
        type: '4-Week Internship',
        responsibilities: [
          'Built Python automation and data-handling modules, reducing manual effort during a 4-week internship.',
        ],
      },
    ],
  },

  projects: {
    kicker: '03 / SELECTED PROJECTS',
    headingBold: 'FEATURED',
    headingLight: 'ENGINEERING WORK.',
    items: [
      {
        id: 'cybersecurity-mentor',
        badge: 'Final-Year Capstone',
        title: 'AI-Based Cybersecurity Mentor – ML Risk Assessment Platform',
        description:
          'Full-stack machine learning security platform pairing an XGBoost behavioral classifier with a rule-based recommendation engine, secure REST backend, and live React 18 risk dashboard.',
        technologies: [
          'Python',
          'XGBoost',
          'Node.js',
          'Express.js',
          'MongoDB',
          'React 18',
          'Chart.js',
          'JWT',
          'bcrypt',
        ],
        metrics: [
          { value: '91.59%', label: 'Accuracy' },
          { value: '0.9636', label: 'ROC AUC' },
          { value: '44', label: 'Behavioral Features' },
          { value: '14', label: 'Integration Tests' },
        ],
        features: [
          'Achieved 91.59% accuracy and 0.9636 ROC AUC by tuning an XGBoost classifier on 44 behavioral features (stratified 70/15/15 split).',
          'Built a rule-based recommendation engine that converts predictions into a 0–100 security score with 3 risk tiers and tailored fixes (MFA, password manager, VPN, updates).',
          'Developed a secure Node.js/Express/MongoDB backend with 7 REST endpoints, JWT authentication, and bcrypt hashing, connected to the Python inference service.',
          'Created a React 18 dashboard with Chart.js charts and risk gauges for live risk visibility, and validated the full stack with 14 automated integration tests.',
        ],
        githubUrl: 'https://github.com/Sugam-3362/AI-Cybersecurity-Mentor',
        githubLabel: 'View on GitHub',
      },
      {
        id: 'hostel-management',
        badge: 'Full-Stack, 2 Portals',
        title: 'Hostel Management System – Student & Admin Portals',
        description:
          'Dual-portal hostel operations platform streamlining student room allotment and real-time administrative management over a unified MongoDB backend.',
        technologies: ['Node.js', 'Express.js', 'MongoDB', 'React (Vite)'],
        metrics: [
          { value: '2', label: 'Dedicated Portals' },
          { value: '4', label: 'Room Types' },
          { value: 'CRUD', label: 'Real-Time Ops' },
        ],
        features: [
          'Streamlined room allotment with a Node.js/Express/MongoDB student portal featuring login, merit-rank view, block selection, 4 room types, and allocation confirmation.',
          'Built a React (Vite) admin portal with a statistics dashboard and CRUD operations for students, blocks, and rooms on real-time MongoDB data.',
        ],
        githubUrl: 'https://github.com/Sugam-3362/Hostel-room-allocation',
        githubLabel: 'View on GitHub',
      },
    ],
  },

  skills: {
    kicker: '04 / TECHNICAL SKILLS',
    headingBold: 'TOOLS &',
    headingLight: 'CAPABILITIES.',
    categories: [
      {
        id: 'languages',
        name: 'Languages',
        items: ['Python', 'C', 'C++', 'JavaScript'],
      },
      {
        id: 'frontend',
        name: 'Frontend',
        items: ['React.js', 'HTML5', 'CSS3', 'Tailwind CSS', 'Vite', 'Chart.js'],
      },
      {
        id: 'backend',
        name: 'Backend & Data',
        items: ['Node.js', 'Express.js', 'MongoDB (Mongoose)', 'REST APIs', 'JWT Authentication'],
      },
      {
        id: 'aiml',
        name: 'AI / ML',
        items: ['XGBoost', 'scikit-learn', 'pandas', 'NumPy', 'Generative AI', 'Speech Transcription APIs'],
      },
      {
        id: 'corecs',
        name: 'Core CS',
        items: ['Data Structures', 'Algorithms', 'Object-Oriented Programming (OOP)', 'DBMS', 'Operating Systems'],
      },
      {
        id: 'tools',
        name: 'Tools',
        items: ['Git', 'GitHub', 'VS Code'],
      },
    ],
  },

  education: {
    kicker: '05 / EDUCATION',
    headingBold: 'ACADEMIC',
    headingLight: 'FOUNDATION.',
    items: [
      {
        institution: 'Vellore Institute of Technology (VIT), Vellore',
        degree: 'B.Tech in Computer Science & Engineering',
        period: '2023 – 2027',
        score: 'CGPA: 8.42',
        coursework: 'Coursework: Data Structures & Algorithms, Operating Systems, Database Management Systems',
      },
      {
        institution: 'Kathmandu Model College, Bagbazar, Nepal',
        degree: '12th Grade',
        period: '2021 – 2023',
        score: 'Percentage: 94.75%',
      },
      {
        institution: 'DAV School, Biratnagar, Nepal',
        degree: '10th Grade',
        period: '2021',
        score: 'Percentage: 93.75%',
      },
    ],
  },

  certifications: {
    kicker: '06 / CERTIFICATIONS & ACTIVITIES',
    headingBold: 'CREDENTIALS &',
    headingLight: 'LEADERSHIP.',
    items: [
      {
        category: 'Certification',
        title: 'Generative AI Literacy',
        issuer: 'NASSCOM',
        meta: 'Certificate ID: 25311207719 · Dec 2025',
      },
      {
        category: 'Workshop',
        title: 'Full Stack Development Webinar',
        issuer: 'WsCube Tech',
        meta: 'Full Stack Web Development',
      },
      {
        category: 'Leadership & Activities',
        title: 'University Technical & Cultural Events',
        issuer: 'VIT Vellore Team Collaboration',
        meta: 'Organized university-level technical and cultural events as part of a team.',
      },
    ],
  },

  testimonials: {
    kicker: '08 / TESTIMONIALS & ENDORSEMENTS',
    headingBold: 'TRUSTED',
    headingLight: 'COLLABORATION.',
    note: 'Placeholder endorsement slots aligned to your verified internships and academic work — replace with real quotes in portfolio-data.js.',
    items: [
      {
        context: 'Full Stack Internship · May–Jun 2025',
        quote:
          'Add a verified supervisor or teammate quote from your 4-week Full Stack Developer internship at Paaila Technologies.',
        author: 'Mentor / Team Lead (Placeholder)',
        affiliation: 'Paaila Technologies',
        isPlaceholder: true,
      },
      {
        context: 'Python Internship · Jun–Jul 2025',
        quote:
          'Add a verified supervisor or colleague quote highlighting your Python automation and data-handling work at Brand Builder.',
        author: 'Internship Supervisor (Placeholder)',
        affiliation: 'Brand Builder',
        isPlaceholder: true,
      },
      {
        context: 'Capstone & Campus Leadership · 2023–2027',
        quote:
          'Add a verified faculty mentor or project teammate endorsement from your B.Tech CSE capstone and event organizing work at VIT Vellore.',
        author: 'Faculty / Teammate (Placeholder)',
        affiliation: 'VIT Vellore',
        isPlaceholder: true,
      },
    ],
  },
};
