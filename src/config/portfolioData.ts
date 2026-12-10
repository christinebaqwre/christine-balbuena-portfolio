export interface SkillCategory {
  id: string;
  group: 'code' | 'ml' | 'tools' | 'docs';
  title: string;
  items: string[];
  swatchColor: string;
}

export interface ProjectItem {
  id: string;
  number: string;
  name: string;
  category: string;
  filterKey: 'web' | 'desktop' | 'documentation';
  statusLabel: string;
  awardBadge?: string;
  awardRecognition?: string;
  isDocumentationOnly?: boolean;
  description: string;
  highlightsTitle: string;
  highlights: string[];
  technologies: string[];
  image: string;
  imageAlt: string;
  frameBg: string;
  repoUrl?: string;
  privateDeploymentNote?: string;
  statusNote: string;
}

export interface JourneyEntry {
  id: string;
  index: string;
  periodLabel: string;
  type: string;
  title: string;
  context: string;
  summary: string;
  takeaways: string[];
  surfaceBg: string;
  markerBg: string;
}

export interface InterestItem {
  id: string;
  index: string;
  title: string;
  description: string;
  surfaceBg: string;
}

export interface AchievementItem {
  id: string;
  index: string;
  title: string;
  category: string;
  issuerLabel: string;
  dateLabel?: string;
  details: string[];
  surfaceBg: string;
  accentBg: string;
  subtitle?: string;
  isFeaturedAward?: boolean;
}

export interface ContactDetailItem {
  id: string;
  label: string;
  value: string;
  href?: string;
  isPlaceholder?: boolean;
}

export const portfolioConfig = {
  identity: {
    name: 'Christine SP. Balbuena',
    role: 'Information Systems Student | Aspiring IT Professional',
    greeting: 'Personal Portfolio',
    heroDescription:
      'Information Systems student who builds web apps with Django and machine learning.',
    locationNote: 'BS Information Systems · Richwell Colleges, Incorporated',
    heroPortrait: '/src/assets/images/portrait_christine_hero_20261207.jpg',
    heroPortraitAlt: 'Christine SP. Balbuena in a black blazer, standing in front of a red car outdoors',
    aboutPhoto: '/src/assets/images/portrait_christine_about_1795617180434.jpg',
    aboutPhotoAlt: 'Study desk with notebook and laptop',
  },

  featuredAward: {
    sectionLabel: 'Featured Recognition',
    eventLabel: 'Final Colloquium',
    awardTitle: 'BEST PROJECT',
    projectTitle:
      'NutriTrack: AI-Assisted Nutrition Monitoring and Growth Prediction System for Community Health Center',
    recognition: 'Recognized as Best Project during the Final Colloquium.',
  },

  navigation: [
    { id: 'hero', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'skills', label: 'Skills' },
    { id: 'work', label: 'Projects' },
    { id: 'journey', label: 'Journey' },
    { id: 'interests', label: 'Interests' },
    { id: 'achievements', label: 'Certificates' },
    { id: 'contact', label: 'Contact' },
  ],

  about: {
    sectionLabel: 'About',
    heading: 'Learning Through Technology and Experience',
    paragraphs: [
      'I am a fourth-year Bachelor of Science in Information Systems student at Richwell Colleges, Incorporated, with an interest in technology and computer-related fields.',
      'I enjoy exploring different areas of technology, learning how digital systems work, and developing practical technical skills. Through academic projects, I have gained experience in web development, backend and frontend development, database management, machine learning integration, software testing, and system deployment.',
      'One of my major academic experiences is NutriTrack, an AI-assisted nutrition monitoring and growth prediction system developed for a community health center. It was recognized as Best Project during the Final Colloquium, then deployed and officially turned over to the client.',
      'I am continuously learning and looking forward to gaining more practical experience in the Information Technology field.',
    ],
    facts: [
      {
        label: 'Program',
        value: 'Bachelor of Science in Information Systems (Fourth Year)',
        swatch: '#C9B8F0',
      },
      {
        label: 'Institution',
        value: 'Richwell Colleges, Incorporated',
        swatch: '#C5D2B9',
      },
      {
        label: 'Technical Focus',
        value: 'Web Development, Databases, ML Integration, Testing & Deployment',
        swatch: '#E9C6CD',
      },
      {
        label: 'Capstone System',
        value: 'NutriTrack — Deployed and Officially Turned Over to Client',
        swatch: '#F1E7B9',
      },
    ],
  },

  skills: {
    sectionLabel: 'Skills',
    heading: 'Technical Toolkit',
    categories: [
      {
        id: 'programming',
        group: 'code',
        title: 'Programming',
        items: ['Python', 'JavaScript', 'Java', 'Dart', 'HTML', 'CSS'],
        swatchColor: '#C9B8F0',
      },
      {
        id: 'frontend',
        group: 'code',
        title: 'Frontend & Mobile',
        items: ['React', 'JSX', 'Flutter', 'Bootstrap', 'Django Templates'],
        swatchColor: '#F5DFE4',
      },
      {
        id: 'backend',
        group: 'code',
        title: 'Backend',
        items: ['Django', 'Django REST Framework'],
        swatchColor: '#C5D2B9',
      },
      {
        id: 'database',
        group: 'code',
        title: 'Database',
        items: ['PostgreSQL', 'Supabase', 'Firebase'],
        swatchColor: '#F1E7B9',
      },
      {
        id: 'ml-data',
        group: 'ml',
        title: 'Machine Learning & Data Processing',
        items: ['Scikit-learn', 'Pandas', 'NumPy', 'Joblib'],
        swatchColor: '#E9C6CD',
      },
      {
        id: 'libraries-tools',
        group: 'tools',
        title: 'Libraries & Tools',
        items: ['Chart.js', 'Leaflet', 'ReportLab', 'OpenPyXL', 'Git', 'GitHub', 'NetBeans'],
        swatchColor: '#DDD5F2',
      },
      {
        id: 'deployment-supporting',
        group: 'tools',
        title: 'Deployment & Supporting Technologies',
        items: ['Render', 'Gunicorn', 'WhiteNoise', 'Cloudinary'],
        swatchColor: '#D8D3C8',
      },
      {
        id: 'system-documentation',
        group: 'docs',
        title: 'System Documentation & Design',
        items: [
          'Use Case Diagrams',
          'Functional Decomposition Diagram (FDD)',
          'Data Flow Diagram (DFD)',
          'Entity Relationship Diagrams (ERD)',
          'Flowcharts',
          'Wireframing',
          'UI/UX Prototyping',
        ],
        swatchColor: '#C9B8F0',
      },
    ] as SkillCategory[],
  },

  projects: {
    sectionLabel: 'Projects',
    heading: 'Selected Work',
    items: [
      {
        id: 'nutritrack',
        number: '01',
        name: 'NutriTrack: AI-Assisted Nutrition Monitoring and Growth Prediction System for Community Health Center',
        category: 'Capstone Project | Web & Mobile System (APK) | AI/ML Integration',
        filterKey: 'web',
        statusLabel: 'Deployed · Turned Over to Client',
        awardBadge: 'AWARD-WINNING PROJECT',
        awardRecognition: 'Best Project — Final Colloquium',
        description:
          'A web and mobile (Android APK) nutrition monitoring and child growth prediction system designed to support community health center operations. It provides child and guardian management, nutrition monitoring, growth forecasting, future malnutrition-risk prediction, data visualization, and reporting features.',
        highlightsTitle: 'My Contributions',
        highlights: [
          'Worked on frontend and backend development.',
          'Managed database-related functionalities.',
          'Integrated trained machine learning models for growth forecasting and future malnutrition-risk prediction.',
          'Worked on reporting, data visualization, and system functionalities.',
          'Participated in testing, debugging, deployment, and client handover.',
        ],
        technologies: [
          'Python',
          'Django',
          'Flutter',
          'Dart',
          'JavaScript',
          'HTML',
          'CSS',
          'Bootstrap',
          'PostgreSQL',
          'Scikit-learn',
          'Pandas',
          'NumPy',
          'Joblib',
          'Chart.js',
          'Git',
          'GitHub',
          'Render',
        ],
        image: '/assets/aistudio/image_4927f7ef.png',
        imageAlt:
          'NutriTrack web application dashboard showing Barangay Bunsuran III overview, navigation sidebar, and nutrition monitoring metrics',
        frameBg: '#C5D2B9',
        privateDeploymentNote:
          'Deployed privately for the partner community health center to protect sensitive child health records (demo available upon request).',
        statusNote: 'Project Status: Deployed and officially turned over to the client.',
      },
      {
        id: 'clothing-shop-supplier',
        number: '02',
        name: 'Clothing Shop Supplier Management System',
        category: 'Web-Based Academic Project',
        filterKey: 'web',
        statusLabel: 'Local Development Only',
        description:
          'A website developed for managing supplier-related information for a clothing shop.',
        highlightsTitle: 'Project Overview',
        highlights: [
          'Developed to organize and manage supplier-related records for a clothing shop.',
          'Built with React, HTML, CSS, JSX, and Supabase.',
          'Local development only (not publicly hosted or deployed yet).',
        ],
        technologies: ['React', 'HTML', 'CSS', 'JSX', 'Supabase'],
        image: '/src/assets/images/project_portfolio_preview_1795617181125.jpg',
        imageAlt: 'Clothing Shop Supplier Management System interface preview',
        frameBg: '#C9B8F0',
        statusNote:
          'Project Status: Local Development Only. This project is not publicly hosted or deployed yet.',
      },
      {
        id: 'exam-scheduler-richwell',
        number: '03',
        name: 'Exam Scheduler System for Richwell Colleges, Incorporated',
        category: 'Desktop Academic Project | Java Application',
        filterKey: 'desktop',
        statusLabel: 'Local Development Only',
        description:
          'A desktop-based exam scheduling system developed for Richwell Colleges, Incorporated to organize and manage examination schedules.',
        highlightsTitle: 'Project Overview',
        highlights: [
          'Developed an exam scheduling system tailored for Richwell Colleges, Incorporated.',
          'Built as a desktop application using Java in NetBeans.',
          'Local development only (not publicly hosted or deployed online).',
        ],
        technologies: ['Java', 'NetBeans'],
        image: '/src/assets/images/project_future_preview_1795617181327.jpg',
        imageAlt: 'Exam Scheduler System for Richwell Colleges, Incorporated project preview',
        frameBg: '#DDD5F2',
        statusNote:
          'Project Status: Local Development Only. Academic desktop application built with Java and NetBeans.',
      },
      {
        id: 'domeng-vulcanizing-docs',
        number: '04',
        name: 'Domeng Vulcanizing Shop Supplier and Inventory Management System',
        category: 'System Documentation | Academic Project',
        filterKey: 'documentation',
        statusLabel: 'Documentation Only',
        isDocumentationOnly: true,
        description:
          'An academic project focused on documenting a proposed supplier and inventory management system for a vulcanizing shop.',
        highlightsTitle: 'Project Scope',
        highlights: [
          'Focused on documenting a proposed supplier and inventory management system for a vulcanizing shop.',
          'This project consists of documentation only — it is not a developed website or application.',
        ],
        technologies: [],
        image: '/src/assets/images/project_future_preview_1795617181327.jpg',
        imageAlt: 'System documentation workspace preview for Domeng Vulcanizing Shop project',
        frameBg: '#E9C6CD',
        statusNote:
          'Project Scope: This project consists of system documentation only. It is not a developed website or application.',
      },
      {
        id: 'pijc-lpg-docs',
        number: '05',
        name: 'PIJC LPG Point of Sale, Inventory and Delivery Management System',
        category: 'System Documentation | Academic Project',
        filterKey: 'documentation',
        statusLabel: 'Documentation Only',
        isDocumentationOnly: true,
        description:
          'An academic project focused on documenting a proposed point-of-sale, inventory, and delivery management system for an LPG business.',
        highlightsTitle: 'Project Scope',
        highlights: [
          'Focused on documenting a proposed point-of-sale, inventory, and delivery management system for an LPG business.',
          'This project consists of documentation only — it is not a developed website or application.',
        ],
        technologies: [],
        image: '/src/assets/images/project_future_preview_1795617181327.jpg',
        imageAlt: 'System documentation workspace preview for PIJC LPG project',
        frameBg: '#F1E7B9',
        statusNote:
          'Project Scope: This project consists of system documentation only. It is not a developed website or application.',
      },
    ] as ProjectItem[],
  },

  journey: {
    sectionLabel: 'Education & Milestones',
    heading: 'Academic Path & Milestones',
    editableCaption: 'Chronological Academic Timeline',
    entries: [
      {
        id: 'grade-11-poetry',
        index: '01',
        periodLabel: 'Grade 11',
        type: 'Academic Achievement',
        title: 'Top 10 – Poetry Writing Competition',
        context: 'Senior High School',
        summary:
          'Placed in the Top 10 of the Poetry Writing Competition during Grade 11.',
        takeaways: ['Academic Recognition', 'Poetry Writing Competition', 'Grade 11'],
        surfaceBg: '#FAF8F3',
        markerBg: '#C9B8F0',
      },
      {
        id: 'grade-12-honors',
        index: '02',
        periodLabel: 'Grade 12',
        type: 'Academic Recognition',
        title: 'With High Honors',
        context: 'Richwell Colleges, Incorporated',
        summary:
          'Completed Grade 12 With High Honors at Richwell Colleges, Incorporated.',
        takeaways: ['With High Honors', 'Grade 12', 'Richwell Colleges, Incorporated'],
        surfaceBg: '#F5DFE4',
        markerBg: '#E9C6CD',
      },
      {
        id: 'college-bsis',
        index: '03',
        periodLabel: 'College',
        type: 'Fourth Year Student',
        title: 'Bachelor of Science in Information Systems',
        context: 'Richwell Colleges, Incorporated',
        summary:
          'Pursuing a Bachelor of Science in Information Systems at Richwell Colleges, Incorporated as a fourth-year student.',
        takeaways: ['BS Information Systems', 'Fourth Year Student', 'Richwell Colleges, Incorporated'],
        surfaceBg: '#C5D2B9',
        markerBg: '#A994DC',
      },
      {
        id: 'expected-graduation-2027',
        index: '04',
        periodLabel: '2027',
        type: 'Upcoming Milestone',
        title: 'Expected Graduation',
        context: 'Bachelor of Science in Information Systems',
        summary:
          'Expected completion of the Bachelor of Science in Information Systems program in 2027.',
        takeaways: ['Expected Graduation', 'Class of 2027'],
        surfaceBg: '#F1E7B9',
        markerBg: '#29272C',
      },
    ] as JourneyEntry[],
  },

  interests: {
    sectionLabel: 'Areas of Interest',
    heading: 'Areas I Enjoy Exploring',
    description:
      'Key areas of Information Technology that I enjoy studying and applying in real projects.',
    items: [
      {
        id: 'web-software-development',
        index: '01',
        title: 'Web and Software Development',
        description:
          'Building web applications from the frontend to the backend, and writing clear, working code.',
        surfaceBg: '#C9B8F0',
      },
      {
        id: 'database-management',
        index: '02',
        title: 'Database Management',
        description:
          'Organizing records, tables, and queries so systems keep data accurate and easy to find.',
        surfaceBg: '#C5D2B9',
      },
      {
        id: 'computer-systems-support',
        index: '03',
        title: 'Computer Systems and Technical Support',
        description:
          'Learning hardware, system setup, and troubleshooting to keep computers working well.',
        surfaceBg: '#F1E7B9',
      },
      {
        id: 'information-systems',
        index: '04',
        title: 'Information Systems',
        description:
          'Studying how systems, processes, and documentation help organizations work better.',
        surfaceBg: '#E9C6CD',
      },
      {
        id: 'ml-ai-emerging',
        index: '05',
        title: 'Machine Learning, AI, and Emerging Technologies',
        description:
          'Exploring how data models and new technologies can make systems smarter and more useful.',
        surfaceBg: '#DDD5F2',
      },
    ] as InterestItem[],
  },

  achievements: {
    sectionLabel: 'Certifications & Recognition',
    heading: 'Certificates & Milestones',
    editableCaption: 'Capstone Recognition, Certifications & Milestones',
    items: [
      {
        id: 'capstone-best-project',
        index: 'AWARD',
        title: 'BEST PROJECT',
        subtitle:
          'NutriTrack: AI-Assisted Nutrition Monitoring and Growth Prediction System for Community Health Center',
        category: 'Capstone Recognition',
        issuerLabel: 'Recognized during the Final Colloquium.',
        dateLabel: 'BS Information Systems Capstone Project',
        details: [
          'Award: BEST PROJECT',
          'Project: NutriTrack: AI-Assisted Nutrition Monitoring and Growth Prediction System for Community Health Center',
          'Recognition: Recognized during the Final Colloquium.',
        ],
        surfaceBg: '#FBF6E6',
        accentBg: '#F2E5BE',
        isFeaturedAward: true,
      },
      {
        id: 'cisco-networking-basics',
        index: '01',
        title: 'Cisco Networking Basics',
        category: 'Certificate 01',
        issuerLabel: 'Issuing Organization: Cisco',
        details: [
          'Certificate: Cisco Networking Basics',
          'Issuing Organization: Cisco',
        ],
        surfaceBg: '#FAF8F3',
        accentBg: '#C9B8F0',
      },
      {
        id: 'cisco-intro-cybersecurity',
        index: '02',
        title: 'Cisco Introduction to Cybersecurity',
        category: 'Certificate 02',
        issuerLabel: 'Issuing Organization: Cisco',
        details: [
          'Certificate: Cisco Introduction to Cybersecurity',
          'Issuing Organization: Cisco',
        ],
        surfaceBg: '#F5DFE4',
        accentBg: '#E9C6CD',
      },
      {
        id: 'tesda-css-nc2',
        index: '03',
        title: 'Computer Systems Servicing NC II',
        category: 'Certificate 03',
        issuerLabel: 'Issuing Organization: TESDA',
        dateLabel: 'Assessment Result: Competent',
        details: [
          'Qualification: Computer Systems Servicing NC II',
          'Issuing Organization: TESDA',
          'Assessment Result: Competent',
        ],
        surfaceBg: '#F1E7B9',
        accentBg: '#C5D2B9',
      },
      {
        id: 'skillfront-iso-20000',
        index: '04',
        title: 'ISO/IEC 20000 IT Service Management Associate',
        category: 'Certificate 04',
        issuerLabel: 'Issuing Organization: SkillFront',
        details: [
          'Certificate: ISO/IEC 20000 IT Service Management Associate',
          'Issuing Organization: SkillFront',
        ],
        surfaceBg: '#EFEBF8',
        accentBg: '#C9B8F0',
      },
    ] as AchievementItem[],
  },

  contact: {
    sectionLabel: 'Contact',
    heading: 'Let’s connect.',
    description:
      'Open to learning opportunities, academic collaboration, and entry-level IT experience. Send a note anytime.',
    email: 'christinebalbuena0427@gmail.com',
    details: [
      {
        id: 'contact-number',
        label: 'Contact Number',
        value: '09483453414',
        isPlaceholder: true,
      },
      {
        id: 'location',
        label: 'Location',
        value: 'Plaridel, Bulacan, Philippines',
        isPlaceholder: true,
      },
      {
        id: 'linkedin',
        label: 'LinkedIn Profile',
        value: 'linkedin.com/in/christine-balbuena-88a864431',
        href: 'https://www.linkedin.com/in/christine-balbuena-88a864431',
        isPlaceholder: true,
      },
      {
        id: 'github',
        label: 'GitHub Profile',
        value: 'github.com/christinebaqwre',
        href: 'https://github.com/christinebaqwre',
        isPlaceholder: true,
      },
    ] as ContactDetailItem[],
  },
} as const;
