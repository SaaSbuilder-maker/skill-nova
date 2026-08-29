import React from 'react';
import {
  Sparkles,
  ArrowRight,
  Target,
  Flame,
  BookOpen,
  CheckCircle2,
  PlayCircle,
  Clock,
  Layers,
  Code2,
  Award,
  Zap,
  Check,
} from 'lucide-react';
import { UniconLogo } from './UniconLogo';
import { SAMPLE_ROADMAPS } from '../data/sampleRoadmaps';

interface LandingPageProps {
  onGetStarted: () => void;
  onSelectSample: (sampleKey: string) => void;
}

const FEATURE_CARDS = [
  {
    icon: Target,
    title: 'Custom Goal-Based Curriculum',
    description:
      'Enter any tech role, skill level, and available study hours. AI creates a week-by-week syllabus designed for your pace.',
    iconColor: 'text-indigo-400',
    iconBg: 'bg-indigo-500/10 border-indigo-500/20',
  },
  {
    icon: PlayCircle,
    title: 'Curated Educational Videos',
    description:
      'Watch structured video tutorials and lectures from verified educators, strictly filtered for learning without distractions.',
    iconColor: 'text-red-400',
    iconBg: 'bg-red-500/10 border-red-500/20',
  },
  {
    icon: BookOpen,
    title: 'Multi-Format Resource Hub',
    description:
      'Access official docs, cheatsheets, certified courses (Coursera/Udemy/Google), and interactive Colab sandboxes in one view.',
    iconColor: 'text-purple-400',
    iconBg: 'bg-purple-500/10 border-purple-500/20',
  },
  {
    icon: Flame,
    title: 'Daily Streak & Consistency Tracker',
    description:
      'Stay accountable with an interactive 14-day study heatmap, active streak counters, and finished topic logs.',
    iconColor: 'text-amber-400',
    iconBg: 'bg-amber-500/10 border-amber-500/20',
  },
];

const POPULAR_PATHS = [
  {
    key: 'python-ai-engineer',
    title: 'Python & AI Engineer',
    duration: '5 Months (20 Weeks)',
    pace: '2 Hours / Day',
    level: 'Beginner to Advanced',
    topics: ['Python Core', 'PyTorch', 'Vector DBs', 'RAG Pipelines', 'vLLM'],
    tag: 'Most Popular',
  },
  {
    key: 'fullstack-web',
    title: 'Full-Stack Web Developer',
    duration: '4 Weeks',
    pace: '2 Hours / Day',
    level: 'Beginner',
    topics: ['React 19', 'FastAPI', 'Tailwind CSS', 'TypeScript', 'SaaS Deployment'],
    tag: 'Fast Track',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Define Your Goal & Pace',
    description:
      'Tell the AI your target role, preferred timeline, daily time budget, and any skills you already know.',
  },
  {
    step: '02',
    title: 'Receive Your Structured Plan',
    description:
      'Get an organized syllabus breaking down weeks and lessons with core concepts, estimated times, and hands-on tasks.',
  },
  {
    step: '03',
    title: 'Learn, Practice & Track',
    description:
      'Stream lessons, read official references, build exercises, write notes, and grow your daily learning streak.',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onGetStarted,
  onSelectSample,
}) => {
  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-12 space-y-16 sm:space-y-24">
      {/* 1. Hero Section */}
      <section className="text-center space-y-6 pt-4 sm:pt-8 relative">
        {/* Subtle Ambient Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 sm:w-[600px] h-72 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="flex items-center justify-center">
          <UniconLogo size="xl" className="mb-2" />
        </div>

        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-tight sm:leading-tight max-w-4xl mx-auto">
          Master Tech Skills with a{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-indigo-200 to-emerald-300">
            Personalized Study Roadmap
          </span>
        </h1>

        {/* Concise, perfect tagline */}
        <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto font-normal leading-relaxed">
          AI-tailored weekly tech roadmaps with curated video lessons, official docs, and daily streak tracking.
        </p>

        {/* Primary CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={onGetStarted}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-base font-bold shadow-xl shadow-indigo-600/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <span>Create My Study Plan</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => onSelectSample('python-ai-engineer')}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-[#0E0E14] hover:bg-[#181822] border border-[#272728] text-slate-300 hover:text-white text-sm font-semibold transition-all"
          >
            <PlayCircle className="w-4 h-4 text-indigo-400" />
            <span>Explore Python & AI Demo</span>
          </button>
        </div>

        {/* Quick Highlights Pill Row */}
        <div className="pt-4 flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-xs text-slate-400 font-medium">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>100% Free & Open-Access</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-indigo-400" />
            <span>Zero Distraction Learning</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-amber-400" />
            <span>Daily Streak Motivation</span>
          </div>
        </div>
      </section>

      {/* 2. Feature Highlights (4 Clean Cards) */}
      <section className="space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Everything You Need to Reach Your Tech Goal
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">
            A complete student environment designed to keep you focused and consistent from day one to career mastery.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURE_CARDS.map((card, idx) => {
            const Icon = card.icon;
            return (
              <div
                key={idx}
                className="bg-[#0A0A0C] border border-[#18181b] hover:border-[#272738] rounded-2xl p-5 space-y-3 transition-all group"
              >
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${card.iconBg} ${card.iconColor}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-indigo-300 transition-colors">
                  {card.title}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {card.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. How It Works (Simple 3 Steps) */}
      <section className="bg-[#0A0A0C] border border-[#18181b] rounded-3xl p-6 sm:p-10 space-y-8">
        <div className="text-center space-y-2">
          <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider">
            Simple 3-Step Process
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            How SkillNova Works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {HOW_IT_WORKS_STEPS.map((item, idx) => (
            <div key={idx} className="relative space-y-3 p-4 rounded-2xl bg-[#050507] border border-[#14141a]">
              <div className="text-2xl font-extrabold text-indigo-500/40 font-mono">
                {item.step}
              </div>
              <h3 className="text-sm sm:text-base font-bold text-white">
                {item.title}
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Popular Ready-to-Learn Roadmaps */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
              Quick Starter Pathways
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mt-1">
              Start with a Proven Curriculum
            </h2>
          </div>
          <button
            onClick={onGetStarted}
            className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 self-start sm:self-auto"
          >
            <span>Or build a custom one</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {POPULAR_PATHS.map((path) => (
            <div
              key={path.key}
              className="bg-[#0A0A0C] border border-[#18181b] hover:border-indigo-500/30 rounded-3xl p-6 space-y-4 transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-[11px] font-bold">
                    {path.tag}
                  </span>
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    {path.duration} • {path.pace}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-white">
                    {path.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Level: <strong className="text-slate-300">{path.level}</strong>
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {path.topics.map((t, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded-md bg-[#121216] border border-[#27272a] text-[11px] text-slate-300"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[#18181b] flex items-center justify-between gap-3">
                <span className="text-xs text-slate-400">Includes videos & practice</span>
                <button
                  onClick={() => onSelectSample(path.key)}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all flex items-center gap-1.5"
                >
                  <span>Start This Roadmap</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Bottom Simple CTA */}
      <section className="bg-gradient-to-r from-indigo-950/40 via-[#0A0A0C] to-indigo-950/40 border border-indigo-500/20 rounded-3xl p-8 sm:p-12 text-center space-y-5">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Ready to Start Your Student Learning Journey?
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 max-w-lg mx-auto">
          No sign-ups required. Generate your custom plan in seconds and begin learning today.
        </p>
        <button
          onClick={onGetStarted}
          className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm sm:text-base font-bold shadow-xl shadow-indigo-600/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          <Sparkles className="w-4 h-4" />
          <span>Launch AI Curriculum Builder</span>
        </button>
      </section>
    </div>
  );
};
