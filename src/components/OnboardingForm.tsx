import React, { useState, useEffect } from 'react';
import { Sparkles, Clock, Calendar, Globe, BookOpen, Layers, ArrowRight, CheckCircle2, FastForward, Target, ArrowLeft, Zap } from 'lucide-react';
import { UniconLogo } from './UniconLogo';
import { StudyPreferences } from '../types';

interface OnboardingFormProps {
  onGenerate: (prefs: StudyPreferences) => void;
  isLoading: boolean;
  onSelectSample: (sampleKey: string) => void;
  onBack?: () => void;
}

const PRESET_ROLES = [
  {
    role: 'Full-Stack Web Developer',
    timeline: '4 Weeks',
    dailyTime: '2 Hours',
    language: 'English',
    level: 'Beginner' as const,
    focusAreas: 'React 19, FastAPI, Tailwind CSS, Modern TypeScript',
    alreadyKnownTopics: '',
    customGoal: 'Build & deploy a full-stack SaaS application',
    key: 'fullstack-web',
  },
  {
    role: 'Python & AI Engineer',
    timeline: '5 Months (20 Weeks)',
    dailyTime: '2 Hours',
    language: 'English',
    level: 'Beginner' as const,
    focusAreas: 'PyTorch, LangChain, Vector Databases, RAG Pipelines, vLLM',
    alreadyKnownTopics: 'Basic Python syntax & Git',
    customGoal: 'Crack Senior AI/ML Engineer technical interview & build RAG microservice',
    key: 'python-ai-engineer',
  },
  {
    role: 'Data Analyst & SQL Specialist',
    timeline: '6 Weeks',
    dailyTime: '1.5 Hours',
    language: 'English',
    level: 'Beginner' as const,
    focusAreas: 'PostgreSQL, Window Functions, Pandas, PowerBI DAX',
    alreadyKnownTopics: 'Excel basics',
    customGoal: 'Deliver executive business intelligence KPI dashboard portfolio',
  },
  {
    role: 'DevOps & Cloud Architect',
    timeline: '8 Weeks',
    dailyTime: '2 Hours',
    language: 'English',
    level: 'Intermediate' as const,
    focusAreas: 'Docker, Kubernetes, GitHub Actions CI/CD, Terraform, AWS',
    alreadyKnownTopics: 'Linux commands & basic networking',
    customGoal: 'Automate zero-downtime production Kubernetes deployment pipeline',
  },
];

const LANGUAGES = [
  'English',
  'Hindi',
  'Spanish',
  'French',
  'German',
  'Portuguese',
  'Japanese',
  'Korean',
  'Arabic',
];

export const OnboardingForm: React.FC<OnboardingFormProps> = ({
  onGenerate,
  isLoading,
  onBack,
}) => {
  const [formData, setFormData] = useState<StudyPreferences>({
    targetRole: 'Python & AI Engineer',
    timeline: '5 Months (20 Weeks)',
    dailyTime: '2 Hours',
    language: 'English',
    currentLevel: 'Beginner',
    focusAreas: 'PyTorch, LangChain, Vector Databases, RAG Pipelines, vLLM',
    alreadyKnownTopics: 'Basic Python syntax & Git',
    customGoalOrDeadline: 'Crack Senior AI Engineer interview & build production RAG microservice',
  });

  const [loadingStep, setLoadingStep] = useState(0);

  useEffect(() => {
    let interval: any;
    if (isLoading) {
      setLoadingStep(0);
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev < 2 ? prev + 1 : prev));
      }, 1000);
    } else {
      setLoadingStep(0);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  const LOADING_STEPS = [
    'Analyzing target role, skill prerequisites & daily schedule...',
    'Structuring weekly milestones & pacing...',
    'Curating video search keywords & hands-on practice tasks...',
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.targetRole.trim()) return;
    onGenerate(formData);
  };

  const handleApplyPreset = (preset: typeof PRESET_ROLES[0]) => {
    setFormData((prev) => ({
      ...prev,
      targetRole: preset.role,
      timeline: preset.timeline,
      dailyTime: preset.dailyTime,
      language: preset.language,
      currentLevel: preset.level,
      focusAreas: preset.focusAreas || prev.focusAreas,
      alreadyKnownTopics: preset.alreadyKnownTopics || '',
      customGoalOrDeadline: preset.customGoal || prev.customGoalOrDeadline,
    }));
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-6 md:py-10 animate-fade-in">
      {onBack && (
        <button
          onClick={onBack}
          className="mb-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0A0A0C] hover:bg-[#14141c] border border-[#27272a] text-slate-400 hover:text-slate-200 text-xs font-semibold transition-all"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </button>
      )}

      <div className="bg-[#0A0A0C] border border-[#18181b] rounded-2xl p-6 sm:p-10 shadow-2xl relative overflow-hidden">
        {/* Subtle Background Glow */}
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

        {/* Header Section */}
        <div className="text-center mb-8 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            Adaptive AI Curriculum Architect
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mb-2">
            Build Your Custom Tech Study Roadmap
          </h1>
          <p className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto">
            Input any technical goal, custom timeline, or topics you already know. Our AI architect computes your learning capacity and engineers a week-by-week syllabus paired with curated YouTube videos.
          </p>
        </div>

        {/* Quick Role Presets */}
        <div className="mb-6">
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Quick Career Presets:
          </label>
          <div className="flex flex-wrap gap-2">
            {PRESET_ROLES.map((preset) => {
              const isSelected = formData.targetRole === preset.role;
              return (
                <button
                  key={preset.role}
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  className={`text-xs sm:text-sm font-medium px-3.5 py-1.5 rounded-full border transition-all duration-150 flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-indigo-500/15 border-indigo-500 text-indigo-300 shadow-sm shadow-indigo-500/20'
                      : 'bg-[#121216] border-[#27272a] text-slate-300 hover:border-slate-500 hover:text-white'
                  }`}
                >
                  {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />}
                  {preset.role}
                </button>
              );
            })}
          </div>
        </div>

        {/* Form Inputs */}
        <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Target Role */}
            <div className="md:col-span-2 space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                Target Role / Subject Goal <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={formData.targetRole}
                  onChange={(e) => setFormData({ ...formData, targetRole: e.target.value })}
                  placeholder="e.g. AI Engineer, iOS Swift Developer, Embedded Systems & C++, Cybersecurity Analyst"
                  className="w-full bg-[#050507] border border-[#27272a] focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                />
              </div>
            </div>

            {/* Timeline */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                Timeline Duration <span className="text-red-400">*</span>
              </label>
              <select
                value={formData.timeline}
                onChange={(e) => setFormData({ ...formData, timeline: e.target.value })}
                className="w-full bg-[#050507] border border-[#27272a] focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 rounded-xl px-4 py-3 text-sm text-white outline-none transition-all cursor-pointer"
              >
                <option value="2 Weeks">2 Weeks (Intensive Sprint)</option>
                <option value="4 Weeks">4 Weeks (1 Month - Standard Sprint)</option>
                <option value="6 Weeks">6 Weeks (1.5 Months - Core Deep Dive)</option>
                <option value="8 Weeks">8 Weeks (2 Months - Comprehensive)</option>
                <option value="12 Weeks">12 Weeks (3 Months - Zero to Hero)</option>
                <option value="16 Weeks">16 Weeks (4 Months - Professional Track)</option>
                <option value="5 Months (20 Weeks)">5 Months (20 Weeks - Deep Specialization)</option>
                <option value="6 Months (24 Weeks)">6 Months (24 Weeks - Career Transition)</option>
                <option value="1 Year">1 Year (Mastery Program)</option>
              </select>
            </div>

            {/* Daily Time */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-emerald-400" />
                Daily Time Commitment <span className="text-red-400">*</span>
              </label>
              <select
                value={formData.dailyTime}
                onChange={(e) => setFormData({ ...formData, dailyTime: e.target.value })}
                className="w-full bg-[#050507] border border-[#27272a] focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 rounded-xl px-4 py-3 text-sm text-white outline-none transition-all cursor-pointer"
              >
                <option value="1 Hour">1 Hour / day (Steady Pace)</option>
                <option value="1.5 Hours">1.5 Hours / day</option>
                <option value="2 Hours">2 Hours / day (Recommended)</option>
                <option value="3 Hours">3 Hours / day</option>
                <option value="4+ Hours">4+ Hours / day (Full-Time Immersion)</option>
              </select>
            </div>

            {/* Language */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-purple-400" />
                Tutorial Video Language <span className="text-red-400">*</span>
              </label>
              <select
                value={formData.language}
                onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                className="w-full bg-[#050507] border border-[#27272a] focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 rounded-xl px-4 py-3 text-sm text-white outline-none transition-all cursor-pointer"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>

            {/* Skill Level */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                Current Experience Level
              </label>
              <select
                value={formData.currentLevel}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    currentLevel: e.target.value as StudyPreferences['currentLevel'],
                  })
                }
                className="w-full bg-[#050507] border border-[#27272a] focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 rounded-xl px-4 py-3 text-sm text-white outline-none transition-all cursor-pointer"
              >
                <option value="Beginner">Beginner (Start from baseline)</option>
                <option value="Intermediate">Intermediate (Have fundamental skills)</option>
                <option value="Advanced">Advanced (Skip basics, go deep)</option>
              </select>
            </div>

            {/* Focus Areas */}
            <div className="md:col-span-2 space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-cyan-400" />
                Specific Focus Areas or Preferred Tech Stack (Optional)
              </label>
              <input
                type="text"
                value={formData.focusAreas || ''}
                onChange={(e) => setFormData({ ...formData, focusAreas: e.target.value })}
                placeholder="e.g. PyTorch, LangChain, Vector Databases, Microservices, System Design"
                className="w-full bg-[#050507] border border-[#27272a] focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
              />
            </div>

            {/* NEW OPTION BOX 1: Topics Already Known (Skip / Fast-Track) */}
            <div className="md:col-span-2 space-y-1.5 p-3.5 rounded-xl bg-[#111116] border border-[#27272a]/80">
              <label className="block text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
                <FastForward className="w-3.5 h-3.5 text-emerald-400" />
                Topics / Concepts You Already Know (Skip or Fast-Track)
              </label>
              <input
                type="text"
                value={formData.alreadyKnownTopics || ''}
                onChange={(e) => setFormData({ ...formData, alreadyKnownTopics: e.target.value })}
                placeholder="e.g. Basic Python syntax, Git, HTML/CSS, basic SQL (AI will skip introductory basics and start deeper)"
                className="w-full bg-[#050507] border border-[#27272a] focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition-all"
              />
              <p className="text-[11px] text-slate-400">
                Mention anything you have already mastered so the AI skips redundant introductory tutorials and focuses your time on advanced architecture & projects.
              </p>
            </div>

            {/* NEW OPTION BOX 2: Specific Target Goal, Project or Interview Deadline */}
            <div className="md:col-span-2 space-y-1.5 p-3.5 rounded-xl bg-[#111116] border border-[#27272a]/80">
              <label className="block text-xs font-semibold text-indigo-300 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-indigo-400" />
                Specific Target Goal, Project or Exam / Interview Target (Optional)
              </label>
              <input
                type="text"
                value={formData.customGoalOrDeadline || ''}
                onChange={(e) => setFormData({ ...formData, customGoalOrDeadline: e.target.value })}
                placeholder="e.g. Crack Senior AI Engineer interview in 5 months, build a production RAG microservice, or launch a SaaS"
                className="w-full bg-[#050507] border border-[#27272a] focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition-all"
              />
              <p className="text-[11px] text-slate-400">
                Helps the AI align all weekly milestones, hands-on practice tasks, and portfolio capstones directly toward this real-world target.
              </p>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full mt-4 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-semibold py-3.5 px-6 rounded-xl shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 transition-all duration-200 transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Architecting Custom Curriculum...</span>
              </>
            ) : (
              <>
                <span>Generate AI Study Roadmap</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Dynamic Loading status indicator */}
        {isLoading && (
          <div className="mt-6 p-4 rounded-2xl bg-indigo-950/40 border border-indigo-500/30 space-y-3">
            <div className="flex items-center justify-between text-xs text-indigo-300 font-semibold">
              <span className="flex items-center gap-2">
                <div className="w-3.5 h-3.5 rounded-full border-2 border-indigo-400 border-t-transparent animate-spin" />
                {LOADING_STEPS[loadingStep]}
              </span>
              <span className="text-indigo-400 font-mono">Step {loadingStep + 1} of 3</span>
            </div>
            
            {/* Visual Step Bar */}
            <div className="w-full bg-[#14141e] rounded-full h-1.5 overflow-hidden flex">
              <div
                className="bg-gradient-to-r from-indigo-500 to-emerald-400 h-full transition-all duration-500 ease-out"
                style={{ width: `${((loadingStep + 1) / 3) * 100}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

