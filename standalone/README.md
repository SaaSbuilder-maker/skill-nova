# AI Study Platform (FastAPI + Vanilla JS MVP)

A Minimum Viable Product (MVP) study platform that generates structured, week-by-week roadmaps using AI models (Gemini / OpenAI) and dynamically fetches relevant YouTube tutorials using YouTube Data API v3 (`videoDuration='medium'`).

## Architecture & Two-Step Flow

1. **Generation Phase**:
   - User inputs Goal (Target Role, Timeline, Daily Study Time, Language, Level).
   - FastAPI endpoint `/generate-roadmap` prompts Gemini AI for a structured JSON curriculum.
   - **Constraint**: No URLs are generated. Each lesson provides a `search_keyword`.

2. **Execution Phase**:
   - Frontend stores the JSON syllabus and completion state in `localStorage`.
   - Selecting any lesson calls the YouTube Data API with `search_keyword` and `videoDuration='medium'`.
   - Embeds responsive 16:9 YouTube video player.
   - Mark as complete checkbox updates progress bar and persists state.

## Project Structure

```
├── main.py              # FastAPI backend with /generate-roadmap & CORS
├── requirements.txt     # Python dependencies (fastapi, uvicorn, google-genai, etc.)
├── index.html           # Screen 1 (Onboarding) & Screen 2 (Dual-Pane Dashboard)
├── style.css            # Dark mode responsive design system
└── script.js            # Two-step flow, YouTube API logic, progress & localStorage
```

## Running the Standalone Stack

### 1. Backend (FastAPI)
```bash
# 1. Install dependencies
pip install -r requirements.txt

# 2. Export your Gemini API Key
export GEMINI_API_KEY="your-gemini-api-key"

# 3. Start the FastAPI server
python main.py
# Server runs on http://localhost:8000
```

### 2. Frontend (Vanilla Web Server)
Open `index.html` in any browser or run a lightweight local static server:
```bash
python -m http.server 3000
# Open http://localhost:3000
```
