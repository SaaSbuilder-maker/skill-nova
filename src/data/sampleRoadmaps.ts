import { Roadmap } from '../types';

export const SAMPLE_ROADMAPS: Record<string, Roadmap> = {
  'fullstack-web': {
    title: 'Full-Stack Web Developer Mastery',
    targetRole: 'Full-Stack Web Developer',
    timeline: '4 Weeks',
    dailyTime: '2 Hours',
    language: 'English',
    level: 'Beginner to Intermediate',
    summary:
      'A hands-on, accelerated curriculum covering modern frontend engineering, responsive UI design, backend API architecture, and database integrations.',
    totalWeeks: 4,
    totalEstimatedHours: 56,
    weeks: [
      {
        weekNumber: 1,
        title: 'Modern Frontend & TypeScript Foundations',
        objective: 'Master HTML5 semantic structure, modern CSS flexbox/grid, and TypeScript fundamentals.',
        lessons: [
          {
            id: 'w1-l1',
            lessonNumber: 1,
            title: 'Semantic HTML5 & Modern Layout Architecture',
            description:
              'Learn the structural core of modern web pages, semantic tagging, accessibility (a11y) standards, and DOM layout hierarchy.',
            search_keyword: 'Modern HTML5 Semantic Elements full tutorial',
            estimatedMinutes: 45,
            keyConcepts: ['Semantic Elements', 'DOM Tree Structure', 'Accessibility Basics', 'SEO Metadata'],
            practiceTask: 'Build a semantic personal portfolio structure without styling.',
          },
          {
            id: 'w1-l2',
            lessonNumber: 2,
            title: 'CSS Flexbox & CSS Grid Mastery',
            description:
              'Dive into two-dimensional and one-dimensional CSS layout engines, responsive breakpoints, and modern responsive design patterns.',
            search_keyword: 'CSS Flexbox and CSS Grid responsive tutorial',
            estimatedMinutes: 60,
            keyConcepts: ['Flex Container & Items', 'Grid Template Areas', 'Media Queries', 'Auto-fit vs Auto-fill'],
            practiceTask: 'Create a responsive 3-column bento dashboard grid layout.',
          },
          {
            id: 'w1-l3',
            lessonNumber: 3,
            title: 'Modern JavaScript (ES6+) Core Mechanisms',
            description:
              'Understand closures, promises, async/await, array transformations (map/filter/reduce), and ES modules.',
            search_keyword: 'JavaScript ES6 Async Await Promises tutorial',
            estimatedMinutes: 75,
            keyConcepts: ['Event Loop & Microtasks', 'Async/Await', 'Destructuring & Spread', 'Fetch API'],
            practiceTask: 'Build an asynchronous weather widget fetching live public data.',
          },
          {
            id: 'w1-l4',
            lessonNumber: 4,
            title: 'TypeScript Essentials & Type Safety',
            description:
              'Implement static typing, custom interfaces, generic types, and union types to write bulletproof JavaScript code.',
            search_keyword: 'TypeScript for JavaScript Developers crash course',
            estimatedMinutes: 60,
            keyConcepts: ['Interfaces & Type Aliases', 'Generics', 'Narrowing & Type Guards', 'Utility Types'],
            practiceTask: 'Refactor a JavaScript data processing function with strict TypeScript types.',
          },
        ],
      },
      {
        weekNumber: 2,
        title: 'React 19 & State Management',
        objective: 'Build interactive, component-driven single-page applications with modern React hooks and state architectures.',
        lessons: [
          {
            id: 'w2-l1',
            lessonNumber: 1,
            title: 'React Components, JSX, and Props',
            description:
              'Understand declarative UI composition, virtual DOM reconciliation, pure components, and unidirectional data flow.',
            search_keyword: 'React JS Components and Props tutorial',
            estimatedMinutes: 60,
            keyConcepts: ['Component Lifecycle', 'JSX Rules', 'Props Drilling vs Composition', 'Fragments'],
            practiceTask: 'Build a reusable button and card component library with props.',
          },
          {
            id: 'w2-l2',
            lessonNumber: 2,
            title: 'Essential React Hooks: useState & useEffect',
            description:
              'Manage local component state, side effects, API fetch lifecycles, and cleanup handlers without memory leaks.',
            search_keyword: 'React Hooks useState useEffect deep dive tutorial',
            estimatedMinutes: 65,
            keyConcepts: ['State Immutability', 'Dependency Arrays', 'Effect Cleanups', 'Controlled Inputs'],
            practiceTask: 'Create an interactive task manager with search filter and local state.',
          },
          {
            id: 'w2-l3',
            lessonNumber: 3,
            title: 'Custom Hooks & State Optimization',
            description:
              'Extract reusable business logic into custom hooks, and leverage useMemo and useCallback for high performance.',
            search_keyword: 'React Custom Hooks best practices tutorial',
            estimatedMinutes: 60,
            keyConcepts: ['Custom Hook Design', 'Memoization', 'useCallback & useMemo', 'useRef for DOM'],
            practiceTask: 'Write a useLocalStorage and useDebounce custom hook.',
          },
        ],
      },
      {
        weekNumber: 3,
        title: 'Backend APIs & Database Architecture',
        objective: 'Construct resilient REST and RPC APIs, middleware layers, and relational/document databases.',
        lessons: [
          {
            id: 'w3-l1',
            lessonNumber: 1,
            title: 'Node.js & Express REST API Architecture',
            description:
              'Design scalable HTTP routes, request validation, custom error middleware, and CORS configuration.',
            search_keyword: 'Express JS REST API complete tutorial',
            estimatedMinutes: 70,
            keyConcepts: ['HTTP Verbs & Status Codes', 'Express Routing', 'Middleware Pipeline', 'Error Handling'],
            practiceTask: 'Build a CRUD REST API for a learning notes service.',
          },
          {
            id: 'w3-l2',
            lessonNumber: 2,
            title: 'Database Modeling & Querying',
            description:
              'Connect backend servers to modern databases (PostgreSQL / MongoDB), define schemas, and execute indexed queries.',
            search_keyword: 'PostgreSQL Database schema design tutorial',
            estimatedMinutes: 80,
            keyConcepts: ['Relational Schema Design', 'Foreign Keys & Indexes', 'ORM/Query Builders', 'Data Validation'],
            practiceTask: 'Design a normalized schema for users, courses, and progress records.',
          },
          {
            id: 'w3-l3',
            lessonNumber: 3,
            title: 'Authentication & JWT Security',
            description:
              'Implement secure token-based authentication, password hashing with bcrypt, and protected route middlewares.',
            search_keyword: 'JWT Authentication Express Node tutorial',
            estimatedMinutes: 65,
            keyConcepts: ['JSON Web Tokens', 'Bcrypt Hashing', 'Authorization Headers', 'Security Headers'],
            practiceTask: 'Implement sign-up, sign-in, and auth-protected route endpoints.',
          },
        ],
      },
      {
        weekNumber: 4,
        title: 'Full-Stack Integration, Testing & Deployment',
        objective: 'Connect frontend to backend, implement automated tests, and deploy to modern cloud infrastructure.',
        lessons: [
          {
            id: 'w4-l1',
            lessonNumber: 1,
            title: 'End-to-End Client-Server Integration',
            description:
              'Connect React frontend to Express API with optimistic UI updates, loading skeletons, and retry handling.',
            search_keyword: 'Full Stack Web App React Express integration tutorial',
            estimatedMinutes: 75,
            keyConcepts: ['Axios/Fetch Wrappers', 'Error Boundaries', 'Optimistic UI', 'Cache Invalidation'],
            practiceTask: 'Wire up your frontend dashboard to fetch and persist live database data.',
          },
          {
            id: 'w4-l2',
            lessonNumber: 2,
            title: 'Cloud Deployment & CI/CD Pipelines',
            description:
              'Containerize applications with Docker, configure production environment variables, and deploy to Cloud Run / Vercel.',
            search_keyword: 'Deploy Full Stack Web App Docker Cloud tutorial',
            estimatedMinutes: 60,
            keyConcepts: ['Dockerization', 'Environment Configs', 'Continuous Delivery', 'Domain & SSL'],
            practiceTask: 'Deploy your completed full-stack project live on the web.',
          },
        ],
      },
    ],
  },
  'python-ai-engineer': {
    title: 'Python & AI Engineer Roadmap',
    targetRole: 'Python & AI Engineer',
    timeline: '4 Weeks',
    dailyTime: '2 Hours',
    language: 'English',
    level: 'Beginner to Intermediate',
    summary:
      'Learn Python programming from ground zero, data manipulation with Pandas, and building LLM-powered applications using Gemini API and LangChain.',
    totalWeeks: 4,
    totalEstimatedHours: 56,
    weeks: [
      {
        weekNumber: 1,
        title: 'Python Fundamentals & Data Structures',
        objective: 'Master core Python syntax, list comprehensions, dictionary operations, and functional programming.',
        lessons: [
          {
            id: 'py-w1-l1',
            lessonNumber: 1,
            title: 'Python Core Syntax & Control Flow',
            description: 'Learn variables, dynamic typing, conditional branching, and loop constructs.',
            search_keyword: 'Python full course for beginners tutorial',
            estimatedMinutes: 60,
            keyConcepts: ['Variables & Types', 'For and While Loops', 'Conditional Logic', 'Functions'],
            practiceTask: 'Write a CLI tool that parses and categorizes text data.',
          },
          {
            id: 'py-w1-l2',
            lessonNumber: 2,
            title: 'Python Collections & Comprehensions',
            description: 'Manipulate lists, tuples, dictionaries, sets, and generator expressions efficiently.',
            search_keyword: 'Python Dictionaries Lists and Comprehensions tutorial',
            estimatedMinutes: 60,
            keyConcepts: ['List Comprehensions', 'Dictionary Mappings', 'Set Operations', 'Slicing'],
            practiceTask: 'Process a JSON dataset and extract key statistical metrics.',
          },
        ],
      },
      {
        weekNumber: 2,
        title: 'FastAPI Backend Architecture',
        objective: 'Build high-performance asynchronous REST APIs in Python using FastAPI and Pydantic.',
        lessons: [
          {
            id: 'py-w2-l1',
            lessonNumber: 1,
            title: 'FastAPI Routing & Pydantic Data Models',
            description: 'Construct async endpoints with automatic OpenAPI documentation and data validation.',
            search_keyword: 'FastAPI Python tutorial for beginners',
            estimatedMinutes: 70,
            keyConcepts: ['Async/Await in Python', 'Pydantic Schemas', 'Path & Query Parameters', 'Swagger UI'],
            practiceTask: 'Create a FastAPI microservice for an AI prompt generator.',
          },
        ],
      },
      {
        weekNumber: 3,
        title: 'Generative AI & LLM Integration',
        objective: 'Harness the Google Gemini API, prompt engineering, and structured JSON output for AI applications.',
        lessons: [
          {
            id: 'py-w3-l1',
            lessonNumber: 1,
            title: 'Google Gemini API & Prompt Engineering',
            description: 'Invoke Gemini models, configure system instructions, temperature, and structured response schemas.',
            search_keyword: 'Google Gemini API Python tutorial',
            estimatedMinutes: 60,
            keyConcepts: ['Gemini API SDK', 'Structured JSON Output', 'Prompt Engineering', 'Token Management'],
            practiceTask: 'Build an automated resume analyzer that outputs structured scoring.',
          },
        ],
      },
      {
        weekNumber: 4,
        title: 'RAG & AI Agent Pipelines',
        objective: 'Implement Retrieval-Augmented Generation (RAG) with vector embeddings and deploy production AI agents.',
        lessons: [
          {
            id: 'py-w4-l1',
            lessonNumber: 1,
            title: 'Vector Embeddings & Semantic Search',
            description: 'Convert text into high-dimensional vector embeddings and search with cosine similarity.',
            search_keyword: 'Vector Embeddings Semantic Search tutorial Python',
            estimatedMinutes: 75,
            keyConcepts: ['Vector Databases', 'Semantic Search', 'Chunking Strategies', 'RAG Pipelines'],
            practiceTask: 'Build a document Q&A bot using vector search.',
          },
        ],
      },
    ],
  },
};
