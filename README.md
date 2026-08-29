# SkillNova - Personalized Tech Learning & Curriculum Platform

SkillNova is a full-stack educational web application designed for students and developers to create custom week-by-week learning curricula, track daily study consistency streaks, access curated educational lectures and documentation, and persist progress in the cloud.

---

## 🚀 Key Features

1. **Custom Curriculum Generation**:
   - Generates structured, timely-paced learning roadmaps based on target role, daily study pace, learner level, and custom goals.
   - Paces topics weekly with granular lessons, time estimations, key concepts, and practical coding exercises.

2. **Dual-Pane Study Dashboard & Video Player**:
   - Interactive syllabus navigation with lesson search, week-by-week accordion expanders, and completion checklists.
   - Embedded educational tutorials filtered specifically for learning (distraction-free).
   - In-app markdown and notes editor for capturing code insights per topic.

3. **Multi-Format Resource Hub**:
   - Official documentation and syntax cheat sheets (Python.org, MDN, React.dev, PyTorch, PostgreSQL).
   - Certified academic course links (Coursera, Google Cloud Skills Boost, Udemy, edX).
   - Interactive practice sandboxes (Google Colab notebooks, Kaggle datasets, GitHub templates).

4. **Student Program Dashboard & Streak Tracker**:
   - Daily study streak counter with 14-day interactive activity heatmaps.
   - Study time analytics, hours mastered vs target, and module completion ratios.

5. **Cloud Database & Student Authentication**:
   - Firebase Firestore cloud persistence for enrolled courses, lesson notes, and study logs.
   - Secure Google Sign-In and Email/Password authentication with RBAC security rules.

---

## 🛠️ Architecture & Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, Lucide Icons, Vite
- **Backend**: Node.js & Express API with Vite middleware
- **AI Engine**: Google GenAI SDK (`@google/genai`) with Gemini structured JSON output
- **Database & Auth**: Firebase Firestore & Firebase Authentication
- **External APIs**: YouTube Data API v3 & Gemini Search Grounding

---

## 📦 Project Structure

```text
├── server.ts                 # Express backend server with /api/generate-roadmap & /api/topic-resources
├── src/
│   ├── components/           # Modular React components
│   │   ├── AuthModal.tsx             # Student login & sign-up modal
│   │   ├── CourseManagerModal.tsx    # Enrolled courses & progress switcher
│   │   ├── Dashboard.tsx             # Dual-pane syllabus & video lesson workspace
│   │   ├── LandingPage.tsx           # Interactive home page & popular career tracks
│   │   ├── OnboardingForm.tsx        # Goal, timeline & pace customization form
│   │   ├── StudentProgramDashboard.tsx# Streaks, metrics & activity heatmap
│   │   ├── StudyResourceHub.tsx      # Multi-modal docs, courses & sandbox tabs
│   │   └── VideoPlayer.tsx           # Educational video stream player
│   ├── lib/                  # Firebase & Firestore client services
│   ├── data/                 # Preset sample roadmaps
│   ├── types.ts              # Global TypeScript interfaces
│   ├── App.tsx               # Primary application state coordinator
│   └── main.tsx              # React DOM entry point
├── firestore.rules           # Security rules for student database isolation
└── package.json              # Project dependencies and build scripts
```

---

## ⚡ Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Build for production:
   ```bash
   npm run build
   ```
