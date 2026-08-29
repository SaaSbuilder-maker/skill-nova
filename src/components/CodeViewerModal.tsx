import React, { useState } from 'react';
import { X, Copy, Check, Code, FileCode, Download, ExternalLink, Terminal } from 'lucide-react';

interface CodeViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const FILES = [
  {
    name: 'main.py',
    language: 'python',
    desc: 'FastAPI Backend with /generate-roadmap & CORS',
    code: `"""
FastAPI Backend for AI Study Platform
Generates timely-week structured study roadmaps in JSON format using Gemini / OpenAI AI models.
Constraint: No URLs generated; every lesson provides an optimized 'search_keyword' for YouTube Data API v3.
"""

import os
import json
from typing import List, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from google import genai
from google.genai import types

# Initialize FastAPI App
app = FastAPI(
    title="AI Study Platform Backend",
    description="FastAPI Backend for AI Study Roadmap Generation & YouTube API Integration",
    version="1.0.0"
)

# Add CORS Middleware to allow communication with Vanilla HTML/JS frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic Schemas for Request & Response
class RoadmapRequest(BaseModel):
    targetRole: str = Field(..., example="Full-Stack Web Developer", description="Target career role or subject")
    timeline: str = Field(default="4 Weeks", example="4 Weeks", description="Total duration for study roadmap")
    dailyTime: str = Field(default="2 Hours", example="2 Hours", description="Daily time commitment")
    language: str = Field(default="English", example="Hindi", description="Preferred tutorial language (e.g. English, Hindi, Spanish)")
    currentLevel: Optional[str] = Field(default="Beginner", example="Beginner", description="Learner skill level")
    focusAreas: Optional[str] = Field(default="", example="React, Python, FastAPI", description="Optional focus sub-topics")

class LessonSchema(BaseModel):
    id: str
    lessonNumber: int
    title: str
    description: str
    search_keyword: str
    estimatedMinutes: int
    keyConcepts: List[str]
    practiceTask: Optional[str] = None

class WeekSchema(BaseModel):
    weekNumber: int
    title: str
    objective: str
    lessons: List[LessonSchema]

class RoadmapResponse(BaseModel):
    title: str
    targetRole: str
    timeline: str
    dailyTime: str
    language: str
    level: str
    summary: str
    totalWeeks: int
    totalEstimatedHours: int
    weeks: List[WeekSchema]

@app.get("/")
def health_check():
    return {
        "status": "healthy",
        "service": "AI Study Platform FastAPI Backend",
        "endpoints": ["/generate-roadmap"]
    }

@app.post("/generate-roadmap", response_model=RoadmapResponse)
def generate_roadmap(req: RoadmapRequest):
    """
    Generation Phase:
    Receives user study preferences and calls Gemini AI to produce a structured
    week-by-week syllabus in strict JSON format with search_keywords (NO URLs).
    """
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="GEMINI_API_KEY environment variable is not configured."
        )

    # Initialize Google GenAI client
    client = genai.Client(
        api_key=api_key,
        http_options={"headers": {"User-Agent": "aistudio-build"}}
    )

    prompt = f"""You are a Senior Technical Curriculum Architect and Learning Specialist.
Generate a structured, week-by-week learning roadmap for the following user goal:
- Target Role / Career Goal: "{req.targetRole}"
- Timeline: "{req.timeline}"
- Daily Study Time: "{req.dailyTime}"
- Preferred Language for Tutorials: "{req.language}"
- Current Skill Level: "{req.currentLevel}"
- Specific Focus Areas: "{req.focusAreas or 'Comprehensive foundation to practical mastery'}"

CRITICAL CONSTRAINT:
- DO NOT provide any external URLs, links, or domain names in any field.
- Every single lesson MUST include a highly effective, optimized YouTube "search_keyword" tailored for finding top-rated tutorial videos in the chosen language (e.g. "{req.language} tutorial for ...").
- Organize the roadmap into logical weeks matching the timeline.
- Each week must contain practical lessons matching the daily time allowance.
- Include concise, crystal-clear learning descriptions, bullet points of key concepts, estimated minutes, and hands-on mini-practice tasks."""

    try:
        response = client.models.generate_content(
            model="gemini-3.7-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=RoadmapResponse,
                system_instruction="You are an elite educational AI designing structured curriculum JSON without URLs."
            ),
        )

        if not response.text:
            raise HTTPException(status_code=500, detail="Empty response received from AI model.")

        roadmap_data = json.loads(response.text)
        return roadmap_data

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate roadmap: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    # Start FastAPI server on port 8000
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
`,
  },
  {
    name: 'index.html',
    language: 'html',
    desc: 'Screen 1 (Onboarding) & Screen 2 (Dual-Pane Dashboard)',
    code: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>AI Study Platform - Structured Roadmap & Video Learning</title>
  <link rel="stylesheet" href="style.css" />
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
</head>
<body class="dark-theme">
  <!-- Top Navigation Header -->
  <header class="app-header">
    <div class="header-brand">
      <div class="brand-icon">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg>
      </div>
      <div class="brand-info">
        <h1 class="brand-title">AI Study Platform</h1>
        <span class="brand-badge">MVP Roadmap Engine</span>
      </div>
    </div>
    <div class="header-actions">
      <button id="btn-api-key-config" class="btn-ghost">API Settings</button>
      <button id="btn-new-roadmap" class="btn-secondary hidden">+ New Roadmap</button>
    </div>
  </header>

  <main class="app-main">
    <!-- SCREEN 1: ONBOARDING -->
    <section id="screen-onboarding" class="screen-view">
      <div class="onboarding-card">
        <div class="onboarding-header">
          <div class="hero-chip">AI Curriculum Architect</div>
          <h2 class="hero-heading">Build Your Personalized Study Roadmap</h2>
          <p class="hero-subtext">Submit your target role and schedule. The AI generates a timely-week syllabus and pairs every lesson with YouTube tutorials.</p>
        </div>

        <form id="form-roadmap" class="onboarding-form">
          <div class="form-grid">
            <div class="form-group full-width">
              <label for="targetRole" class="input-label">Target Role / Subject Goal *</label>
              <input type="text" id="targetRole" class="form-input" placeholder="e.g. Full-Stack Web Developer" required value="Full-Stack Web Developer" />
            </div>
            <div class="form-group">
              <label for="timeline" class="input-label">Timeline *</label>
              <select id="timeline" class="form-select">
                <option value="2 Weeks">2 Weeks</option>
                <option value="4 Weeks" selected>4 Weeks</option>
                <option value="8 Weeks">8 Weeks</option>
              </select>
            </div>
            <div class="form-group">
              <label for="dailyTime" class="input-label">Daily Time *</label>
              <select id="dailyTime" class="form-select">
                <option value="1 Hour">1 Hour</option>
                <option value="2 Hours" selected>2 Hours</option>
                <option value="3 Hours">3 Hours</option>
              </select>
            </div>
            <div class="form-group">
              <label for="language" class="input-label">Tutorial Language *</label>
              <select id="language" class="form-select">
                <option value="English" selected>English</option>
                <option value="Hindi">Hindi</option>
                <option value="Spanish">Spanish</option>
              </select>
            </div>
            <div class="form-group">
              <label for="currentLevel" class="input-label">Current Level</label>
              <select id="currentLevel" class="form-select">
                <option value="Beginner" selected>Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>
          <button type="submit" id="btn-generate" class="btn-primary btn-large">
            <span class="btn-text">Generate AI Study Roadmap</span>
            <div class="btn-spinner hidden"></div>
          </button>
        </form>
      </div>
    </section>

    <!-- SCREEN 2: DUAL-PANE DASHBOARD -->
    <section id="screen-dashboard" class="screen-view hidden">
      <div class="dashboard-layout">
        <!-- LEFT SIDEBAR: WEEKS & LESSONS -->
        <aside class="dashboard-sidebar">
          <div class="sidebar-header">
            <h2 id="sidebar-roadmap-title" class="roadmap-title">Roadmap Title</h2>
            <div class="progress-box">
              <div class="progress-label-row">
                <span>Overall Progress</span>
                <span id="progress-percentage">0%</span>
              </div>
              <div class="progress-track"><div id="progress-bar-fill" class="progress-fill"></div></div>
              <div class="progress-sub"><span id="progress-count">0 / 0 Completed</span></div>
            </div>
          </div>
          <div class="sidebar-content">
            <div id="weeks-accordion-container" class="weeks-container"></div>
          </div>
        </aside>

        <!-- MAIN AREA: VIDEO & LESSON SYLLABUS -->
        <div class="dashboard-main">
          <div class="lesson-top-bar">
            <div class="lesson-breadcrumbs">
              <span id="lesson-week-badge" class="week-chip">Week 1</span>
              <span id="lesson-number-badge" class="lesson-chip">Lesson 1</span>
            </div>
            <div class="lesson-actions">
              <label class="completion-toggle">
                <input type="checkbox" id="chk-mark-complete" />
                <span class="toggle-custom"></span>
                <span>Mark as Complete</span>
              </label>
              <div class="nav-buttons">
                <button id="btn-prev-lesson" class="btn-icon">◀</button>
                <button id="btn-next-lesson" class="btn-icon">▶</button>
              </div>
            </div>
          </div>

          <h2 id="current-lesson-title" class="lesson-heading">Lesson Title</h2>

          <!-- 16:9 Video Player -->
          <div class="video-player-wrapper">
            <div class="video-container">
              <iframe id="youtube-iframe" src="" allowfullscreen></iframe>
            </div>
          </div>

          <div class="lesson-body-grid">
            <div class="details-card">
              <h3 class="card-heading">Lesson Description</h3>
              <p id="current-lesson-description" class="card-text"></p>
              <h3 class="card-heading">Core Concepts</h3>
              <ul id="current-lesson-concepts" class="concepts-list"></ul>
            </div>
            <div class="notes-card">
              <h3 class="card-heading">My Study Notes</h3>
              <textarea id="lesson-notes-input" class="notes-textarea" placeholder="Take notes for this lesson..."></textarea>
            </div>
          </div>
        </div>
      </div>
    </section>
  </main>
  <script src="script.js"></script>
</body>
</html>
`,
  },
  {
    name: 'style.css',
    language: 'css',
    desc: 'Modern Dark Mode aesthetic, 16:9 aspect ratio, responsive grid',
    code: `/* Modern Dark Mode Design System */
:root {
  --bg-base: #0b0f17;
  --bg-surface: #111827;
  --bg-surface-raised: #1f2937;
  --border-subtle: #1f293d;
  --text-primary: #f3f4f6;
  --text-secondary: #9ca3af;
  --accent-primary: #3b82f6;
  --accent-emerald: #10b981;
}

body.dark-theme {
  background-color: var(--bg-base);
  color: var(--text-primary);
  font-family: 'Plus Jakarta Sans', sans-serif;
  margin: 0;
}

.dashboard-layout {
  display: grid;
  grid-template-columns: 340px 1fr;
  min-height: calc(100vh - 64px);
}

.video-container {
  position: relative;
  width: 100%;
  padding-top: 56.25%; /* 16:9 ratio */
  background: #000;
  border-radius: 12px;
  overflow: hidden;
}

.video-container iframe {
  position: absolute;
  top: 0; left: 0;
  width: 100%; height: 100%;
  border: none;
}

@media (max-width: 960px) {
  .dashboard-layout { grid-template-columns: 1fr; }
}
`,
  },
  {
    name: 'script.js',
    language: 'javascript',
    desc: 'Two-Step Flow, YouTube API search with videoDuration=medium, localStorage',
    code: `// AI Study Platform - Two-Step Flow Engine
const STATE_KEYS = { ROADMAP: 'ai_study_roadmap', PROGRESS: 'ai_study_progress' };
let currentRoadmap = null;
let currentProgress = { completedLessonIds: [], activeLessonId: null };

// Generation Phase: Submit Goal to /generate-roadmap
async function generateRoadmap(formData) {
  const res = await fetch('/generate-roadmap', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData)
  });
  const data = await res.json();
  currentRoadmap = data.data || data;
  localStorage.setItem(STATE_KEYS.ROADMAP, JSON.stringify(currentRoadmap));
  renderDashboard();
}

// Execution Phase: YouTube Logic with videoDuration='medium'
async function loadYouTubeVideo(searchKeyword, apiKey) {
  if (apiKey) {
    const ytUrl = \`https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoDuration=medium&maxResults=1&q=\${encodeURIComponent(searchKeyword)}&key=\${apiKey}\`;
    const res = await fetch(ytUrl);
    const data = await res.json();
    if (data.items?.length > 0) {
      document.getElementById('youtube-iframe').src = \`https://www.youtube-nocookie.com/embed/\${data.items[0].id.videoId}\`;
      return;
    }
  }
  // Embed search fallback
  document.getElementById('youtube-iframe').src = \`https://www.youtube-nocookie.com/embed?listType=search&list=\${encodeURIComponent(searchKeyword)}\`;
}

// Progress Tracking: Mark as Complete
function toggleLessonCompletion(lessonId, isDone) {
  if (isDone) {
    if (!currentProgress.completedLessonIds.includes(lessonId)) currentProgress.completedLessonIds.push(lessonId);
  } else {
    currentProgress.completedLessonIds = currentProgress.completedLessonIds.filter(id => id !== lessonId);
  }
  localStorage.setItem(STATE_KEYS.PROGRESS, JSON.stringify(currentProgress));
  updateProgressBar();
}
`,
  },
  {
    name: 'requirements.txt',
    language: 'plaintext',
    desc: 'Python Backend Dependencies',
    code: `fastapi>=0.110.0
uvicorn[standard]>=0.28.0
pydantic>=2.6.0
google-genai>=0.1.1
python-dotenv>=1.0.1
requests>=2.31.0
`,
  },
];

export const CodeViewerModal: React.FC<CodeViewerModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const currentFile = FILES[activeTab];

  const handleCopy = () => {
    navigator.clipboard.writeText(currentFile.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const element = document.createElement('a');
    const file = new Blob([currentFile.code], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = currentFile.name;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-fade-in">
      <div className="bg-[#0A0A0C] border border-[#18181b] rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-[#18181b] flex items-center justify-between bg-[#050507]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
              <FileCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white">
                Standalone Project Code Exporter
              </h3>
              <p className="text-xs text-slate-400">
                Pure FastAPI (Python) & Vanilla HTML, CSS, JavaScript files
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-[#121216] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* File Tabs */}
        <div className="flex items-center gap-1 px-4 py-2 bg-[#050507]/60 border-b border-[#18181b] overflow-x-auto">
          {FILES.map((file, idx) => (
            <button
              key={file.name}
              onClick={() => setActiveTab(idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 transition-all whitespace-nowrap ${
                activeTab === idx
                  ? 'bg-[#121216] text-indigo-400 border border-indigo-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#121216]/50'
              }`}
            >
              <Terminal className="w-3 h-3" />
              {file.name}
            </button>
          ))}
        </div>

        {/* File Description Bar & Actions */}
        <div className="px-5 py-2.5 bg-[#0E0E12] border-b border-[#18181b] flex items-center justify-between text-xs">
          <span className="text-slate-300 font-mono">
            {currentFile.name} — <span className="text-slate-400 font-sans">{currentFile.desc}</span>
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#121216] hover:bg-[#1c1c24] border border-[#27272a] text-slate-200 text-xs font-medium transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy Code'}</span>
            </button>
            <button
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition-colors shadow-sm shadow-indigo-500/20"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </button>
          </div>
        </div>

        {/* Code Content */}
        <div className="flex-1 overflow-auto p-4 bg-[#050507] font-mono text-xs text-slate-300 leading-relaxed">
          <pre className="select-all">
            <code>{currentFile.code}</code>
          </pre>
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3 border-t border-[#18181b] bg-[#050507] flex items-center justify-between text-xs text-slate-400">
          <span>All files are also saved under <code>/standalone/</code> in the project directory.</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-[#121216] hover:bg-[#1c1c24] border border-[#27272a] text-white rounded-lg font-medium transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
