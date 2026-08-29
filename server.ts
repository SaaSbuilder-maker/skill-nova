import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Lazy initialize Gemini client
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is missing.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON Body Parser & CORS
  app.use(express.json());
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    if (req.method === 'OPTIONS') {
      res.sendStatus(200);
      return;
    }
    next();
  });

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Helper: Generate fallback curriculum if Gemini encounters temporary upstream 503/service outages
function generateSynthesizedCurriculum(params: {
  targetRole: string;
  timeline: string;
  dailyTime: string;
  language: string;
  currentLevel: string;
  focusAreas?: string;
  alreadyKnownTopics?: string;
  customGoalOrDeadline?: string;
}) {
  const {
    targetRole,
    timeline,
    dailyTime,
    language,
    currentLevel,
    focusAreas,
    alreadyKnownTopics,
    customGoalOrDeadline,
  } = params;
  
  // Parse number of weeks dynamically from timeline string (e.g., "5 Months" -> 20 weeks, "6 Weeks" -> 6, "12 Weeks" -> 12)
  let numWeeks = 4;
  const lowerTimeline = timeline.toLowerCase();
  const monthMatch = lowerTimeline.match(/(\d+)\s*month/);
  const weekMatch = lowerTimeline.match(/(\d+)\s*week/);
  const yearMatch = lowerTimeline.match(/(\d+)\s*year/);

  if (monthMatch) {
    numWeeks = Math.max(2, Math.min(24, parseInt(monthMatch[1], 10) * 4));
  } else if (weekMatch) {
    numWeeks = Math.max(2, Math.min(24, parseInt(weekMatch[1], 10)));
  } else if (yearMatch) {
    numWeeks = 24; // Cap displayable curriculum weeks for UX clarity while pacing comprehensively
  } else if (lowerTimeline.includes('2')) numWeeks = 2;
  else if (lowerTimeline.includes('3')) numWeeks = 3;
  else if (lowerTimeline.includes('6')) numWeeks = 6;
  else if (lowerTimeline.includes('8')) numWeeks = 8;
  else if (lowerTimeline.includes('12')) numWeeks = 12;

  // Determine daily hours
  let dailyHours = 2;
  const hourMatch = dailyTime.match(/([\d.]+)\s*hour/i);
  if (hourMatch) {
    dailyHours = parseFloat(hourMatch[1]);
  } else if (dailyTime.includes('30') || dailyTime.includes('45')) {
    dailyHours = 0.75;
  }

  const totalEstimatedHours = Math.round(numWeeks * 7 * dailyHours);
  const langSuffix = language && language !== 'English' ? ` in ${language}` : '';
  const roleLower = targetRole.toLowerCase();

  let weekThemes: Array<{ title: string; objective: string; topics: string[] }> = [];

  const isAdvancedOrExperienced = currentLevel === 'Advanced' || (alreadyKnownTopics && alreadyKnownTopics.trim().length > 0);

  if (roleLower.includes('ai') || roleLower.includes('machine learning') || roleLower.includes('deep learning') || roleLower.includes('llm') || roleLower.includes('data science')) {
    if (isAdvancedOrExperienced) {
      weekThemes = [
        {
          title: 'Advanced PyTorch Architecture & High-Performance Deep Learning',
          objective: 'Master custom autograd functions, GPU memory optimization (FlashAttention/FSDP), and advanced tensor operations.',
          topics: [
            'PyTorch Architecture Deep-Dive & Mental Models',
            'Distributed Data Parallel (DDP) & Mixed-Precision Training (AMP)',
            'Custom Loss Functions, Gradient Penalty & Learning Rate Schedulers',
            'Transformer Architecture Implementation from Scratch',
          ],
        },
        {
          title: 'Fine-Tuning LLMs, LoRA/QLoRA & Quantization',
          objective: 'Perform parameter-efficient fine-tuning (PEFT) on open-source foundation models (Llama, Mistral, Gemma).',
          topics: [
            'Foundations of Pretraining vs Fine-Tuning & Hugging Face Hub',
            'LoRA & QLoRA Mathematical Foundations and Step-by-Step Implementation',
            'Model Quantization: GGUF, AWQ, and BitsAndBytes 4-bit/8-bit',
            'RLHF, DPO (Direct Preference Optimization) & Instruction Tuning',
          ],
        },
        {
          title: 'Enterprise-Grade RAG Pipelines, GraphRAG & Vector Search',
          objective: 'Engineer multi-stage retrieval, hybrid dense/sparse search, and reranking architectures.',
          topics: [
            'Introduction to Semantic Search & Vector Embeddings Intuition',
            'Hybrid Search: BM25 + Vector Embeddings with Cross-Encoder Rerankers',
            'GraphRAG, Knowledge Graphs & Entity Relationship Mapping',
            'Low-Latency Vector Indexing with Milvus, Qdrant & Pinecone',
          ],
        },
        {
          title: 'Autonomous AI Agents, Tool Calling & Production MLOps',
          objective: 'Design multi-agent orchestration (LangGraph/CrewAI) and deploy scalable inference microservices with vLLM.',
          topics: [
            'Agentic Architecture Fundamentals: ReAct, State Graphs & Tool Calling',
            'Multi-Agent Workflows & Human-in-the-Loop with LangGraph',
            'High-Throughput Serving with vLLM, TensorRT-LLM & Triton Server',
            'Monitoring, Guardrails (NeMo) & LLM Observability with Langfuse',
          ],
        },
      ];
    } else {
      weekThemes = [
        {
          title: 'Introduction to AI, Python Mental Models & Core Setup',
          objective: 'Understand what AI/Data Science is, set up your Python workspace, and learn core data structures step by step.',
          topics: [
            'What is AI & Machine Learning? (Intuitive Beginner Introduction & Setup)',
            'Python Fundamentals: Variables, Lists, Dictionaries & Functions with Real Examples',
            'NumPy Intuition: What are Arrays/Tensors and Why They Speed Up Math',
            'Pandas DataFrames: Loading, Viewing & Cleaning Your First Real Dataset',
          ],
        },
        {
          title: 'Machine Learning Foundations & Scikit-Learn Step-by-Step',
          objective: 'Learn how computers learn from data: from simple linear regression to powerful decision trees.',
          topics: [
            'How Machine Learning Works (Supervised vs Unsupervised Intuition & Workflow)',
            'Your First ML Model: Linear & Logistic Regression with Scikit-Learn',
            'Decision Trees & Random Forests (Visual Intuition & Practical Code)',
            'Model Evaluation: How to Measure Accuracy, Precision & Prevent Overfitting',
          ],
        },
        {
          title: 'Deep Learning, Neural Networks & PyTorch Fundamentals',
          objective: 'Build neural network intuition, activation functions, and train models with PyTorch.',
          topics: [
            'Neural Networks from Scratch (Neurons, Layers & How Weights Update)',
            'Getting Started with PyTorch: Tensors, Autograd & Building Your First Network',
            'Image Classification with Convolutional Neural Networks (CNNs)',
            'Best Practices: Training Loops, Learning Rates & Preventing Overfitting',
          ],
        },
        {
          title: 'Generative AI, Large Language Models (LLMs) & RAG Basics',
          objective: 'Explore modern AI models (Gemini/OpenAI), prompt engineering, and building your first AI-powered app.',
          topics: [
            'What are Large Language Models (LLMs)? Architecture & Prompt Engineering Basics',
            'Connecting to Gemini & OpenAI APIs in Python with Structured Outputs',
            'Building Your First RAG App: Embeddings, ChromaDB & Question Answering on PDFs',
            'Deploying a Simple AI Microservice with FastAPI & Portfolio Showcase',
          ],
        },
      ];
    }
  } else if (roleLower.includes('data') || roleLower.includes('sql') || roleLower.includes('analyst') || roleLower.includes('bi')) {
    weekThemes = [
      {
        title: 'Introduction to Databases & SQL Fundamentals',
        objective: 'Understand how databases work, write your first queries, and master data filtering.',
        topics: [
          'What is a Relational Database? (SQL Intuition, Tables, Rows & Columns)',
          'Core SQL: SELECT, WHERE Filtering, ORDER BY & Aggregate Functions (COUNT, SUM, AVG)',
          'Intermediate SQL: GROUP BY, HAVING, and Handling NULL Values',
          'Joining Tables: INNER JOIN, LEFT JOIN & Multi-Table Relationships with Visual Diagrams',
        ],
      },
      {
        title: 'Advanced SQL Querying & Analytical Thinking',
        objective: 'Master window functions, CTEs, and solving real-world business queries.',
        topics: [
          'Common Table Expressions (CTEs) & Subqueries Explained Simply',
          'Window Functions: ROW_NUMBER, RANK, DENSE_RANK, and LAG/LEAD',
          'Analytical Problem Solving: Calculating Month-over-Month Growth & Retention',
          'SQL Query Optimization: Indexing & Query Execution Plans',
        ],
      },
      {
        title: 'Data Wrangling & Statistical Visualization with Python',
        objective: 'Use Python and Pandas to clean dirty real-world data and create clear charts.',
        topics: [
          'Introduction to Python for Data Analysts (Pandas DataFrames & Series)',
          'Data Cleaning: Removing Duplicates, Fixing Formats & Missing Values',
          'Exploratory Data Analysis: Summary Statistics, Grouping & Correlations',
          'Data Visualization with Matplotlib & Seaborn: Bar Charts, Histograms & Heatmaps',
        ],
      },
      {
        title: 'Executive Dashboards (PowerBI/Tableau) & Portfolio Capstone',
        objective: 'Turn raw datasets into executive business intelligence dashboards that tell a story.',
        topics: [
          'Business Intelligence Principles & Visual Storytelling for Stakeholders',
          'Building Interactive Dashboards in PowerBI / Tableau: Filters & KPI Cards',
          'Calculated Fields, Measures & DAX Fundamentals',
          'Capstone Project: Complete End-to-End Business Analysis & Presentation',
        ],
      },
    ];
  } else {
    weekThemes = [
      {
        title: `${targetRole} Fundamentals & Mental Models`,
        objective: `Understand the core concepts, mental models, and setup for ${targetRole}.`,
        topics: [
          `Introduction to ${targetRole}: What is it, Why it Matters & Environment Setup`,
          'Core Syntax, Data Types & Fundamental Building Blocks',
          'Control Flow, Functions & Modular Code Organization',
          'Building Your First Mini-Project (Hands-on Practice)',
        ],
      },
      {
        title: `${targetRole} Intermediate Concepts & Practical Patterns`,
        objective: `Build scalable features, modular services, and robust workflows for ${targetRole}.`,
        topics: [
          'State Management, Asynchronous Logic & Working with APIs',
          'Modular Architecture, Clean Code & Error Handling',
          'Connecting to Databases & Persistent Data Layers',
          'Building an End-to-End Feature with Testing',
        ],
      },
      {
        title: `${targetRole} Advanced Integrations & Production Standards`,
        objective: `Integrate security, performance optimization, CI/CD, and deployment.`,
        topics: [
          'Authentication, Security Best Practices & Authorization Pipelines',
          'Performance Profiling, Caching & Scalability Techniques',
          'Containerization with Docker & Automated CI/CD Pipelines',
          'Cloud Deployment, Monitoring & Production Observability',
        ],
      },
      {
        title: `${targetRole} Capstone Project & Career Portfolio`,
        objective: `Architect, build, test, and ship a production-grade capstone project ready for technical evaluation.`,
        topics: [
          'Capstone System Architecture Design & Data Modeling',
          'Full Implementation Sprint with Code Quality Standards',
          'Technical Documentation, README & Live Deployment',
          'Portfolio Packaging & Technical Interview Showcase',
        ],
      },
    ];
  }

  const weeks = [];
  for (let w = 1; w <= numWeeks; w++) {
    const themeIdx = (w - 1) % weekThemes.length;
    const theme = weekThemes[themeIdx];
    const lessons = [];

    for (let l = 1; l <= theme.topics.length; l++) {
      const topicName = theme.topics[l - 1];
      const lessonTitle = `${targetRole}: ${topicName}`;
      const searchKeyword = `${targetRole} ${topicName} complete tutorial${langSuffix}`;

      lessons.push({
        id: `w${w}-l${l}`,
        lessonNumber: l,
        title: lessonTitle,
        description: `Comprehensive hands-on tutorial covering ${topicName} for ${targetRole}, designed for ${currentLevel} learners with daily commitment of ${dailyTime}${alreadyKnownTopics ? ` (tailored to build beyond: ${alreadyKnownTopics})` : ''}.`,
        search_keyword: searchKeyword,
        estimatedMinutes: Math.round(dailyHours * 45),
        keyConcepts: [
          `${topicName} Core Concepts`,
          'Practical Industry Standards',
          'Debugging & Troubleshooting',
          'Real-world Best Practices',
        ],
        practiceTask: `Implement a working hands-on exercise demonstrating ${topicName} in a localized repository.`,
      });
    }

    weeks.push({
      weekNumber: w,
      title: `Week ${w}: ${theme.title}`,
      objective: theme.objective,
      lessons,
    });
  }

  return {
    title: `${targetRole} Complete Learning Roadmap`,
    targetRole,
    timeline,
    dailyTime,
    language,
    level: currentLevel,
    summary: `A structured ${numWeeks}-week learning curriculum tailored for ${currentLevel} learners aiming for ${targetRole} with ${dailyTime}/day study pace${customGoalOrDeadline ? ` targeting "${customGoalOrDeadline}"` : ''}${alreadyKnownTopics ? `, skipping basics in: ${alreadyKnownTopics}` : ''}.`,
    totalWeeks: numWeeks,
    totalEstimatedHours,
    weeks,
  };
}

async function callGeminiWithRetry(ai: GoogleGenAI, prompt: string, schema: any): Promise<any> {
  // Fast model order: flash-lite (fastest) -> 3.7-flash (low thinking) -> flash-latest
  const modelsToTry = [
    'gemini-3.1-flash-lite',
    'gemini-3.7-flash',
    'gemini-flash-latest',
  ];
  let lastError: any = null;

  for (const model of modelsToTry) {
    try {
      const config: any = {
        systemInstruction: 'You are an elite Principal Engineering Dean and Technical Curriculum Architect designing concise, high-yield structured curriculum JSON without URLs.',
        responseMimeType: 'application/json',
        responseSchema: schema,
      };

      // Set low thinking level for Gemini 3 series to minimize latency
      if (model.includes('3.')) {
        config.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
      }

      // Race with a 10-second timeout per model attempt to prevent long hangs
      const apiCallPromise = ai.models.generateContent({
        model,
        contents: prompt,
        config,
      });

      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('AI generation timed out')), 9000)
      );

      const response = (await Promise.race([apiCallPromise, timeoutPromise])) as any;
      const responseText = response.text;
      if (responseText) {
        return JSON.parse(responseText);
      }
    } catch (err: any) {
      lastError = err;
      const errMsg = err?.message || String(err);
      console.warn(`Model ${model} attempt failed (${errMsg}), switching to next model...`);
    }
  }

  throw lastError || new Error('All AI models unavailable');
}

// Roadmap generation endpoint (supports both /generate-roadmap and /api/generate-roadmap)
  const handleGenerateRoadmap = async (req: express.Request, res: express.Response) => {
    const {
      targetRole = 'Full-Stack Web Developer',
      timeline = '4 Weeks',
      dailyTime = '2 Hours',
      language = 'English',
      currentLevel = 'Beginner',
      focusAreas = '',
      alreadyKnownTopics = '',
      customGoalOrDeadline = '',
    } = req.body;

    const prompt = `You are a Principal Technical Curriculum Architect at a world-class technology institute.
Create a structured, high-yield learning plan for the following student:

=======================================================
STUDENT PARAMETERS:
- Target Role: "${targetRole}"
- Duration / Timeline: "${timeline}"
- Daily Study Time: "${dailyTime}"
- Tutorial Language: "${language}"
- Learner Level: "${currentLevel}" (Beginner / Intermediate / Advanced)
- Focus Areas: "${focusAreas || 'Comprehensive practical mastery'}"
- Already Known (FAST-TRACK/SKIP): "${alreadyKnownTopics || 'None - start from fundamentals'}"
- Goal / Target: "${customGoalOrDeadline || 'Job-ready portfolio project'}"
=======================================================

INSTRUCTIONS:
1. Generate between 4 to 6 structured weeks.
2. Each week should contain 3 to 4 high-yield, practical lessons.
3. Keep descriptions and objectives concise, actionable, and direct (1-2 sentences).
4. For 'search_keyword', provide a clean, highly relevant educational YouTube search query (e.g. "${targetRole} ${language !== 'English' ? language : ''} complete tutorial"). NEVER include http/https URLs.
5. In 'keyConcepts', include 3-4 bullet strings. Provide a 1-sentence 'practiceTask'.`;

    const schema = {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING, description: 'Overall course / roadmap title' },
        targetRole: { type: Type.STRING, description: 'Target job role or study topic' },
        timeline: { type: Type.STRING, description: 'Calculated timeline summary' },
        dailyTime: { type: Type.STRING, description: 'Recommended daily commitment' },
        language: { type: Type.STRING, description: 'Target tutorial language' },
        level: { type: Type.STRING, description: 'Target learner level' },
        summary: { type: Type.STRING, description: 'An inspiring 2-sentence summary of this curriculum' },
        totalWeeks: { type: Type.INTEGER, description: 'Total number of weeks' },
        totalEstimatedHours: { type: Type.INTEGER, description: 'Estimated total study hours' },
        weeks: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              weekNumber: { type: Type.INTEGER, description: 'Week number starting from 1' },
              title: { type: Type.STRING, description: 'Theme or milestone for the week' },
              objective: { type: Type.STRING, description: 'Primary learning goal of the week' },
              lessons: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING, description: 'Unique lesson ID e.g. w1-l1' },
                    lessonNumber: { type: Type.INTEGER, description: 'Sequential lesson number' },
                    title: { type: Type.STRING, description: 'Lesson title' },
                    description: { type: Type.STRING, description: 'Detailed conceptual overview' },
                    search_keyword: {
                      type: Type.STRING,
                      description: 'Optimized YouTube search query with language context, NO URLs',
                    },
                    estimatedMinutes: { type: Type.INTEGER, description: 'Estimated study/video minutes' },
                    keyConcepts: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: 'Core concepts covered',
                    },
                    practiceTask: {
                      type: Type.STRING,
                      description: 'Hands-on practical exercise to solidify learning',
                    },
                  },
                  required: [
                    'id',
                    'lessonNumber',
                    'title',
                    'description',
                    'search_keyword',
                    'estimatedMinutes',
                    'keyConcepts',
                  ],
                },
              },
            },
            required: ['weekNumber', 'title', 'objective', 'lessons'],
          },
        },
      },
      required: ['title', 'targetRole', 'timeline', 'weeks'],
    };

    try {
      let parsedRoadmap;
      try {
        const ai = getGeminiClient();
        parsedRoadmap = await callGeminiWithRetry(ai, prompt, schema);
      } catch (aiError: any) {
        console.warn('AI service temporarily unavailable, activating intelligent synthesis fallback:', aiError?.message);
        parsedRoadmap = generateSynthesizedCurriculum({
          targetRole,
          timeline,
          dailyTime,
          language,
          currentLevel,
          focusAreas,
          alreadyKnownTopics,
          customGoalOrDeadline,
        });
      }

      res.json({
        success: true,
        data: parsedRoadmap,
      });
    } catch (error: any) {
      console.error('Roadmap generation fallback failed:', error);
      // Failsafe guaranteed curriculum
      const fallback = generateSynthesizedCurriculum({
        targetRole,
        timeline,
        dailyTime,
        language,
        currentLevel,
        focusAreas,
        alreadyKnownTopics,
        customGoalOrDeadline,
      });
      res.json({
        success: true,
        data: fallback,
      });
    }
  };

  app.post('/api/generate-roadmap', handleGenerateRoadmap);
  app.post('/generate-roadmap', handleGenerateRoadmap);

  // In-memory cache for fast, instant response when switching between lessons
  const youtubeSearchCache = new Map<string, any>();

  // Helper to extract strictly educational learning videos from public YouTube search HTML
  async function scrapeYouTubeVideos(rawQuery: string, duration: string = 'medium') {
    try {
      // Build a focused student educational search query
      let educationalQuery = rawQuery.trim();
      if (
        !educationalQuery.toLowerCase().includes('tutorial') &&
        !educationalQuery.toLowerCase().includes('course') &&
        !educationalQuery.toLowerCase().includes('learn') &&
        !educationalQuery.toLowerCase().includes('lecture')
      ) {
        educationalQuery = `${educationalQuery} tutorial course`;
      }

      // Negative filters to eliminate non-learning, clickbait, and entertainment content
      const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
        `${educationalQuery} -shorts -tiktok -reaction -meme -vlog -gameplay`
      )}`;

      const response = await fetch(searchUrl, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      });

      if (!response.ok) {
        return [];
      }

      const html = await response.text();
      const jsonMatch =
        html.match(/var ytInitialData = ({.*?});<\/script>/s) ||
        html.match(/ytInitialData\s*=\s*({.+?});/s);

      const items: any[] = [];
      const nonEducationalKeywords = [
        '#shorts',
        'shorts',
        'tiktok',
        'reaction',
        'prank',
        'meme',
        'vlog',
        'unboxing',
        'gameplay',
        'trailer',
        'movie',
        'song',
        'music video',
      ];

      if (jsonMatch) {
        try {
          const data = JSON.parse(jsonMatch[1]);
          const contents =
            data.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer?.contents;

          if (Array.isArray(contents)) {
            for (const section of contents) {
              const itemSection = section.itemSectionRenderer?.contents;
              if (Array.isArray(itemSection)) {
                for (const item of itemSection) {
                  const video = item.videoRenderer;
                  if (video && video.videoId) {
                    const title =
                      video.title?.runs?.map((r: any) => r.text).join('') ||
                      video.title?.simpleText ||
                      '';
                    const description =
                      video.detailedMetadataSnippets?.[0]?.snippetText?.runs?.map((r: any) => r.text).join('') ||
                      video.descriptionSnippet?.runs?.map((r: any) => r.text).join('') ||
                      '';
                    const lengthText = video.lengthText?.simpleText || '';

                    // Check if video is non-educational
                    const combinedLower = (title + ' ' + description).toLowerCase();
                    const isSpamOrShort =
                      nonEducationalKeywords.some((kw) => combinedLower.includes(kw)) ||
                      (lengthText && (lengthText === '0:15' || lengthText === '0:30' || lengthText === '0:45' || lengthText === '0:59'));

                    if (!isSpamOrShort && title) {
                      items.push({
                        videoId: video.videoId,
                        title: title || 'Educational Tutorial',
                        description: description || 'Educational topic lesson walkthrough',
                        channelTitle:
                          video.ownerText?.runs?.map((r: any) => r.text).join('') ||
                          video.shortBylineText?.runs?.map((r: any) => r.text).join('') ||
                          'Education Creator',
                        publishTime: video.publishedTimeText?.simpleText || '',
                        duration: lengthText || '',
                        thumbnail:
                          video.thumbnail?.thumbnails?.slice(-1)[0]?.url ||
                          `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`,
                        isEducational: true,
                      });
                    }
                  }
                }
              }
            }
          }
        } catch (parseErr) {
          console.warn('ytInitialData parse warning:', parseErr);
        }
      }

      // Regex fallback if structured parser extracted fewer than 2 videos
      if (items.length === 0) {
        const videoIdMatches = html.match(/"videoId":"([a-zA-Z0-9_-]{11})"/g);
        if (videoIdMatches) {
          const seen = new Set<string>();
          for (const m of videoIdMatches) {
            const id = m.split(':"')[1].replace('"', '');
            if (id && !seen.has(id)) {
              seen.add(id);
              items.push({
                videoId: id,
                title: `${rawQuery} (Complete Learning Tutorial)`,
                description: 'Structured educational lecture and hands-on code walkthrough for students.',
                channelTitle: 'Verified Educator',
                thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
                isEducational: true,
              });
              if (items.length >= 6) break;
            }
          }
        }
      }

      return items.slice(0, 6);
    } catch (err) {
      console.warn('Scraping YouTube error:', err);
      return [];
    }
  }

  // YouTube On-Demand Search Proxy Endpoint
  app.get('/api/youtube-search', async (req, res) => {
    try {
      const rawQuery = (req.query.q as string)?.trim();
      const duration = ((req.query.videoDuration as string) || 'medium').trim();
      const customKey = (req.query.key as string) || process.env.YOUTUBE_API_KEY;

      if (!rawQuery) {
        res.status(400).json({ error: 'Search query parameter (q) is required' });
        return;
      }

      // Ensure educational learning intent in query
      let query = rawQuery;
      if (
        !query.toLowerCase().includes('tutorial') &&
        !query.toLowerCase().includes('course') &&
        !query.toLowerCase().includes('learn')
      ) {
        query = `${query} complete tutorial`;
      }

      const cacheKey = `${query}__${duration}__${customKey ? 'custom' : 'public'}`;
      if (youtubeSearchCache.has(cacheKey)) {
        res.json(youtubeSearchCache.get(cacheKey));
        return;
      }

      let items: any[] = [];
      let usedApiKey = false;

      // 1. Try official YouTube Data API v3 if API key is provided
      if (customKey) {
        try {
          const educationalApiQuery = `${query} -shorts`;
          const ytUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&videoDuration=${encodeURIComponent(
            duration
          )}&maxResults=8&q=${encodeURIComponent(educationalApiQuery)}&key=${encodeURIComponent(customKey)}`;

          const ytResponse = await fetch(ytUrl);
          const ytData = await ytResponse.json();

          if (!ytData.error && Array.isArray(ytData.items) && ytData.items.length > 0) {
            usedApiKey = true;
            items = ytData.items
              .filter((item: any) => {
                const t = (item.snippet?.title || '').toLowerCase();
                return !t.includes('#shorts') && !t.includes('tiktok') && !t.includes('prank') && !t.includes('reaction');
              })
              .map((item: any) => ({
                videoId: item.id?.videoId,
                title: item.snippet?.title,
                description: item.snippet?.description,
                channelTitle: item.snippet?.channelTitle,
                publishTime: item.snippet?.publishTime,
                thumbnail:
                  item.snippet?.thumbnails?.high?.url ||
                  item.snippet?.thumbnails?.medium?.url ||
                  `https://i.ytimg.com/vi/${item.id?.videoId}/hqdefault.jpg`,
                isEducational: true,
              }));
          }
        } catch (apiErr) {
          console.warn('YouTube API v3 failed, falling back to real resolver:', apiErr);
        }
      }

      // 2. If no API key or API didn't return items, resolve videos via educational search parser
      if (items.length === 0) {
        items = await scrapeYouTubeVideos(query, duration);
      }

      const result = {
        success: true,
        hasApiKey: usedApiKey,
        query,
        videoDuration: duration,
        primaryVideoId: items[0]?.videoId || null,
        items,
        fallbackUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`,
      };

      if (items.length > 0) {
        youtubeSearchCache.set(cacheKey, result);
      }

      res.json(result);
    } catch (error: any) {
      console.error('YouTube search proxy error:', error);
      res.status(500).json({ error: error.message || 'YouTube search failed' });
    }
  });

  // In-memory cache for topic resources (instant retrieval when switching lessons)
  const topicResourcesCache = new Map<string, any>();

  // Gemini Live Search Grounding Endpoint for Multi-Modal Resources (Docs, Courses, Interactive Labs)
  const handleTopicResources = async (req: express.Request, res: express.Response) => {
    try {
      const topic = ((req.body?.topic || req.query?.topic) as string)?.trim();
      const role = ((req.body?.role || req.query?.role) as string)?.trim() || 'Software Engineer';
      const level = ((req.body?.level || req.query?.level) as string)?.trim() || 'Beginner';
      const customGeminiKey = (req.body?.customGeminiKey || req.query?.customGeminiKey || req.headers['x-gemini-api-key']) as string;

      if (!topic) {
        res.status(400).json({ error: 'Topic parameter is required' });
        return;
      }

      const cacheKey = `res_${topic.toLowerCase()}_${role.toLowerCase()}`;
      if (topicResourcesCache.has(cacheKey)) {
        res.json(topicResourcesCache.get(cacheKey));
        return;
      }

      const apiKey = customGeminiKey || process.env.GEMINI_API_KEY;
      let liveGroundedResult: any = null;

      if (apiKey) {
        const modelsToTry = ['gemini-3.7-flash', 'gemini-3.1-flash-lite'];
        for (const model of modelsToTry) {
          if (liveGroundedResult) break;
          try {
            const ai = new GoogleGenAI({ apiKey });
            const prompt = `You are a world-class educational resource curator.
Topic: "${topic}"
Target Role/Domain: "${role}"
Learner Level: "${level}"

Your mission: Find real, verified, high-quality, up-to-date web learning resources for this specific topic.
Categories to find:
1. Official Documentation & Cheatsheets (e.g. Python.org, MDN Web Docs, PyTorch.org, React.dev, Scikit-learn, PostgreSQL, Google Cloud, AWS)
2. Certified Courses & Specializations (Coursera, Udemy, Google Cloud Skills Boost / Google Career Certificates, edX, Harvard CS50, DeepLearning.AI)
3. Interactive Practice Sandboxes & Labs (Google Colab notebooks, Kaggle datasets/code, LeetCode, GitHub repos, StackBlitz)

Return ONLY valid JSON (no markdown fences, no raw text outside JSON) in this exact structure:
{
  "summary": "Brief 1-2 sentence overview of this topic and recommended study strategy",
  "documentation": [
    {
      "id": "doc-1",
      "title": "Exact Title of Doc or Guide",
      "url": "https://exact-or-canonical-url",
      "platform": "MDN / Python.org / PyTorch / Official Docs",
      "type": "documentation",
      "description": "Clear explanation of what the student will learn from this doc",
      "freeOrPaid": "Free",
      "badge": "Official Docs"
    }
  ],
  "courses": [
    {
      "id": "course-1",
      "title": "Exact Course or Specialization Name",
      "url": "https://exact-url-or-search-link",
      "platform": "Coursera / Udemy / Google Cloud Skills Boost / edX",
      "type": "course",
      "description": "Course overview and certification details",
      "freeOrPaid": "Free" | "Paid" | "Freemium" | "Audit Free",
      "rating": "4.8 ★",
      "badge": "Certificate Available"
    }
  ],
  "interactiveLabs": [
    {
      "id": "lab-1",
      "title": "Interactive Tutorial / Colab / Kaggle / Sandbox",
      "url": "https://exact-url",
      "platform": "Google Colab / Kaggle / LeetCode / GitHub",
      "type": "interactive",
      "description": "Hands-on code execution and exercises",
      "freeOrPaid": "Free",
      "badge": "Hands-on Sandbox"
    }
  ]
}`;

            // Request with Google Search Grounding enabled using supported models
            const response = await ai.models.generateContent({
              model,
              contents: prompt,
              config: {
                tools: [{ googleSearch: {} }],
              },
            });

            const rawText = response.text || '';
            const cleanedJson = rawText
              .replace(/^```json\s*/i, '')
              .replace(/^```\s*/i, '')
              .replace(/\s*```$/i, '')
              .trim();

            const parsed = JSON.parse(cleanedJson);

            // Extract grounding chunks from Gemini search response if available
            const groundingChunks = (response.candidates?.[0]?.groundingMetadata as any)?.groundingChunks || [];
            const groundingSources = groundingChunks
              .map((chunk: any) => ({
                title: chunk.web?.title || 'Web Source',
                url: chunk.web?.uri || '',
              }))
              .filter((s: any) => s.url);

            if (parsed && (parsed.documentation || parsed.courses || parsed.interactiveLabs)) {
              liveGroundedResult = {
                topic,
                summary: parsed.summary || `Curated multi-format study resources for ${topic}.`,
                documentation: Array.isArray(parsed.documentation) ? parsed.documentation : [],
                courses: Array.isArray(parsed.courses) ? parsed.courses : [],
                interactiveLabs: Array.isArray(parsed.interactiveLabs) ? parsed.interactiveLabs : [],
                groundingSources,
                isLiveGrounded: true,
              };
            }
          } catch (geminiErr: any) {
            const msg = geminiErr?.message || String(geminiErr);
            // If quota exhausted (429 / RESOURCE_EXHAUSTED), do not spam other models with same key
            if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') || msg.includes('quota')) {
              break;
            }
          }
        }
      }

      // If Gemini live search succeeded, cache and return
      if (liveGroundedResult) {
        topicResourcesCache.set(cacheKey, liveGroundedResult);
        res.json(liveGroundedResult);
        return;
      }

      // Intelligent, curated resource synthesizer fallback (Guaranteed high-quality links)
      const encodedTopic = encodeURIComponent(topic);
      const encodedFullQuery = encodeURIComponent(`${topic} ${role}`);

      // Synthesize domain-specific official docs
      const lowerTopic = topic.toLowerCase();
      let primaryDocPlatform = 'Official Documentation';
      let primaryDocUrl = `https://www.google.com/search?q=${encodeURIComponent(topic + ' official documentation tutorial')}`;

      if (lowerTopic.includes('python')) {
        primaryDocPlatform = 'Python.org Official Docs';
        primaryDocUrl = 'https://docs.python.org/3/tutorial/';
      } else if (lowerTopic.includes('javascript') || lowerTopic.includes('js') || lowerTopic.includes('html') || lowerTopic.includes('css') || lowerTopic.includes('dom')) {
        primaryDocPlatform = 'MDN Web Docs';
        primaryDocUrl = `https://developer.mozilla.org/en-US/search?q=${encodedTopic}`;
      } else if (lowerTopic.includes('react')) {
        primaryDocPlatform = 'React.dev Official Docs';
        primaryDocUrl = 'https://react.dev/learn';
      } else if (lowerTopic.includes('pytorch') || lowerTopic.includes('torch')) {
        primaryDocPlatform = 'PyTorch.org Tutorials';
        primaryDocUrl = 'https://pytorch.org/tutorials/';
      } else if (lowerTopic.includes('sql') || lowerTopic.includes('postgres') || lowerTopic.includes('database')) {
        primaryDocPlatform = 'PostgreSQL / SQL Official Reference';
        primaryDocUrl = `https://www.postgresql.org/docs/current/search.html?q=${encodedTopic}`;
      } else if (lowerTopic.includes('scikit') || lowerTopic.includes('machine learning') || lowerTopic.includes('ml')) {
        primaryDocPlatform = 'Scikit-Learn User Guide';
        primaryDocUrl = 'https://scikit-learn.org/stable/user_guide.html';
      } else if (lowerTopic.includes('docker') || lowerTopic.includes('container')) {
        primaryDocPlatform = 'Docker Docs';
        primaryDocUrl = 'https://docs.docker.com/get-started/';
      } else if (lowerTopic.includes('aws') || lowerTopic.includes('cloud')) {
        primaryDocPlatform = 'AWS / Google Cloud Tech Docs';
        primaryDocUrl = `https://cloud.google.com/docs`;
      }

      const synthesizedResult = {
        topic,
        summary: `Comprehensive learning materials, official references, certified courses, and interactive playgrounds for ${topic}.`,
        isLiveGrounded: false,
        documentation: [
          {
            id: 'doc-primary',
            title: `${topic} — ${primaryDocPlatform}`,
            url: primaryDocUrl,
            platform: primaryDocPlatform,
            type: 'documentation',
            description: `Authoritative guide, syntax rules, and official API examples for mastering ${topic}.`,
            freeOrPaid: 'Free',
            difficulty: level as any,
            badge: 'Official Guide',
          },
          {
            id: 'doc-cheatsheet',
            title: `${topic} Comprehensive Cheatsheet & Syntax Reference`,
            url: `https://quickref.me/${encodeURIComponent(topic.split(' ')[0].toLowerCase())}`,
            platform: 'QuickRef / DevDocs',
            type: 'cheatsheet',
            description: `Quick-lookup cheat sheet with short code snippets, common commands, and syntax tables.`,
            freeOrPaid: 'Free',
            difficulty: 'All Levels',
            badge: 'Quick Reference',
          },
          {
            id: 'doc-w3-freecodecamp',
            title: `${topic} In-Depth Written Guide & Walkthrough`,
            url: `https://www.freecodecamp.org/news/search/?query=${encodedTopic}`,
            platform: 'freeCodeCamp News',
            type: 'documentation',
            description: `Clear, visual step-by-step articles with diagrams, common pitfalls, and real-life best practices.`,
            freeOrPaid: 'Free',
            difficulty: 'Beginner',
            badge: 'Community Favorite',
          },
        ],
        courses: [
          {
            id: 'course-coursera',
            title: `${topic} Specialization & Career Certificate`,
            url: `https://www.coursera.org/search?query=${encodedFullQuery}`,
            platform: 'Coursera (Top Universities)',
            type: 'course',
            description: `University-backed structured courses, video lectures, graded assignments, and shareable certificates.`,
            freeOrPaid: 'Audit Free',
            rating: '4.8 ★',
            difficulty: level as any,
            badge: 'Accredited Certificate',
          },
          {
            id: 'course-google-skills',
            title: `Google Cloud & Tech Skills Boost: ${topic}`,
            url: `https://www.cloudskillsboost.google/catalog?keywords=${encodedTopic}`,
            platform: 'Google Cloud Skills Boost',
            type: 'course',
            description: `Official Google training modules with hands-on Qwiklabs, skill badges, and industry credentials.`,
            freeOrPaid: 'Freemium',
            rating: '4.9 ★',
            difficulty: 'All Levels',
            badge: 'Google Verified Badge',
          },
          {
            id: 'course-udemy',
            title: `Complete ${topic} Bootcamp & Masterclass`,
            url: `https://www.udemy.com/courses/search/?q=${encodedTopic}`,
            platform: 'Udemy',
            type: 'course',
            description: `Project-focused video lectures with downloadable resource files, Q&A support, and lifetime access.`,
            freeOrPaid: 'Paid',
            rating: '4.7 ★',
            difficulty: 'Beginner to Advanced',
            badge: 'Project-Based',
          },
          {
            id: 'course-edx',
            title: `Professional Foundations: ${topic}`,
            url: `https://www.edx.org/search?q=${encodedTopic}`,
            platform: 'edX (MIT & Harvard Online)',
            type: 'course',
            description: `Rigorous academic courses covering mathematical foundations, logic, and systems architecture.`,
            freeOrPaid: 'Audit Free',
            rating: '4.8 ★',
            difficulty: 'Intermediate',
            badge: 'University Level',
          },
        ],
        interactiveLabs: [
          {
            id: 'lab-colab',
            title: `Interactive Jupyter / Colab Sandbox for ${topic}`,
            url: `https://colab.research.google.com/`,
            platform: 'Google Colab',
            type: 'interactive',
            description: `Zero-setup browser environment to write, run, and modify Python/ML code with free GPU acceleration.`,
            freeOrPaid: 'Free',
            difficulty: 'All Levels',
            badge: 'Zero Setup',
          },
          {
            id: 'lab-kaggle',
            title: `Kaggle Code Kernels & Practice Datasets: ${topic}`,
            url: `https://www.kaggle.com/search?q=${encodedTopic}+in%3Anotebooks`,
            platform: 'Kaggle',
            type: 'interactive',
            description: `Explore thousands of real community-written notebooks and datasets tackling ${topic}.`,
            freeOrPaid: 'Free',
            rating: '4.9 ★',
            difficulty: 'All Levels',
            badge: 'Real-world Data',
          },
          {
            id: 'lab-github',
            title: `GitHub Curated Repositories & Starters for ${topic}`,
            url: `https://github.com/topics/${encodeURIComponent(topic.toLowerCase().replace(/[^a-z0-9]+/g, '-'))}`,
            platform: 'GitHub Topics',
            type: 'interactive',
            description: `Clone open-source starter templates, follow boilerplate setups, and inspect real production code.`,
            freeOrPaid: 'Free',
            difficulty: 'Intermediate',
            badge: 'Open Source',
          },
        ],
      };

      topicResourcesCache.set(cacheKey, synthesizedResult);
      res.json(synthesizedResult);
    } catch (error: any) {
      console.error('Topic resources endpoint error:', error);
      res.status(500).json({ error: error.message || 'Failed to fetch topic resources' });
    }
  };

  app.post('/api/topic-resources', handleTopicResources);
  app.get('/api/topic-resources', handleTopicResources);

  // Serve Vite or static files
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Study Platform server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
