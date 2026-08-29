import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  ChevronDown,
  ChevronRight,
  Clock,
  Search,
  BookOpen,
  Check,
  ChevronLeft,
  Calendar,
  Sparkles,
  FileText,
  RotateCcw,
  Code2,
  Zap,
  Trash2,
} from 'lucide-react';
import { Roadmap, Lesson, Week } from '../types';
import { StudyResourceHub } from './StudyResourceHub';

interface DashboardProps {
  roadmap: Roadmap;
  completedLessonIds: string[];
  activeLessonId: string;
  onSelectLesson: (lessonId: string) => void;
  onToggleComplete: (lessonId: string) => void;
  notes: Record<string, string>;
  onUpdateNote: (lessonId: string, note: string) => void;
  onResetRoadmap: () => void;
  onOpenCodeViewer: () => void;
  youtubeApiKey?: string;
}

export const Dashboard: React.FC<DashboardProps> = ({
  roadmap,
  completedLessonIds,
  activeLessonId,
  onSelectLesson,
  onToggleComplete,
  notes,
  onUpdateNote,
  onResetRoadmap,
  onOpenCodeViewer,
  youtubeApiKey,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedWeeks, setExpandedWeeks] = useState<Record<number, boolean>>({
    1: true,
    2: true,
    3: true,
    4: true,
  });

  // Calculate overall metrics
  const totalLessons = roadmap.weeks.reduce((acc, w) => acc + w.lessons.length, 0);
  const completedCount = completedLessonIds.length;
  const progressPercent = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  // Flatten lessons list for next / prev navigation
  const allLessons: { lesson: Lesson; week: Week }[] = [];
  roadmap.weeks.forEach((w) => {
    w.lessons.forEach((l) => {
      allLessons.push({ lesson: l, week: w });
    });
  });

  const currentIndex = allLessons.findIndex((item) => item.lesson.id === activeLessonId);
  const currentItem = currentIndex >= 0 ? allLessons[currentIndex] : allLessons[0];
  const activeLesson = currentItem?.lesson;
  const activeWeek = currentItem?.week;

  const handlePrev = () => {
    if (currentIndex > 0) {
      onSelectLesson(allLessons[currentIndex - 1].lesson.id);
    }
  };

  const handleNext = () => {
    if (currentIndex < allLessons.length - 1) {
      onSelectLesson(allLessons[currentIndex + 1].lesson.id);
    }
  };

  const toggleWeekExpand = (weekNum: number) => {
    setExpandedWeeks((prev) => ({
      ...prev,
      [weekNum]: !prev[weekNum],
    }));
  };

  const isCurrentCompleted = activeLesson ? completedLessonIds.includes(activeLesson.id) : false;

  return (
    <div className="w-full flex-1 flex flex-col lg:flex-row min-h-[calc(100vh-64px)] bg-[#050507] text-slate-200">
      {/* =========================================================================
          LEFT SIDEBAR: WEEKS & LESSONS (Dual-Pane Component 1)
          ========================================================================= */}
      <aside className="w-full lg:w-96 xl:w-[410px] bg-[#0A0A0C] border-r border-[#18181b] flex flex-col flex-shrink-0 lg:sticky lg:top-[64px] lg:h-[calc(100vh-64px)]">
        {/* Sidebar Header & Course Meta */}
        <div className="p-4 sm:p-5 border-b border-[#18181b] space-y-3.5 bg-[#0A0A0C]">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-0.5 rounded-full">
                {roadmap.targetRole}
              </span>
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-slate-500" />
                {roadmap.timeline}
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-white leading-tight">
              {roadmap.title}
            </h2>
          </div>

          {/* Progress Card */}
          <div className="bg-[#050507] border border-[#18181b] rounded-xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-300">Curriculum Progress</span>
              <span className="text-emerald-400 font-mono font-bold">{progressPercent}%</span>
            </div>
            <div className="w-full h-2 bg-[#18181b] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-300 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>{completedCount} of {totalLessons} lessons done</span>
              <span>{roadmap.dailyTime} / day</span>
            </div>
          </div>

          {/* Filter Search Input */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search syllabus lessons..."
              className="w-full bg-[#121216] border border-[#27272a] focus:border-indigo-500 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 outline-none transition-all"
            />
          </div>
        </div>

        {/* Weeks & Lessons Scrollable Accordion List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2.5 divide-y divide-[#18181b]">
          {roadmap.weeks.map((week) => {
            const filteredLessons = week.lessons.filter((l) =>
              searchQuery
                ? l.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  l.description.toLowerCase().includes(searchQuery.toLowerCase())
                : true
            );

            if (searchQuery && filteredLessons.length === 0) return null;

            const isExpanded = expandedWeeks[week.weekNumber] ?? true;
            const weekCompletedCount = week.lessons.filter((l) =>
              completedLessonIds.includes(l.id)
            ).length;

            return (
              <div key={week.weekNumber} className="pt-2 first:pt-0">
                {/* Week Accordion Header */}
                <button
                  type="button"
                  onClick={() => toggleWeekExpand(week.weekNumber)}
                  className="w-full flex items-center justify-between p-2 rounded-lg bg-[#121216]/60 hover:bg-[#121216] text-left transition-colors text-xs font-semibold text-slate-200 border border-transparent hover:border-[#27272a]"
                >
                  <div className="flex items-center gap-2">
                    {isExpanded ? (
                      <ChevronDown className="w-3.5 h-3.5 text-indigo-400" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                    )}
                    <span className="text-white font-bold">Week {week.weekNumber}:</span>
                    <span className="text-slate-300 truncate max-w-[180px]">{week.title}</span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">
                    {weekCompletedCount}/{week.lessons.length}
                  </span>
                </button>

                {/* Lessons in Week */}
                {isExpanded && (
                  <div className="mt-1 space-y-1 pl-2">
                    {filteredLessons.map((lesson) => {
                      const isActive = lesson.id === activeLessonId;
                      const isCompleted = completedLessonIds.includes(lesson.id);

                      return (
                        <div
                          key={lesson.id}
                          onClick={() => onSelectLesson(lesson.id)}
                          className={`w-full group flex items-start gap-2.5 p-2.5 rounded-xl text-left text-xs transition-all cursor-pointer border ${
                            isActive
                              ? 'bg-indigo-500/15 border-indigo-500/40 text-white shadow-sm'
                              : 'bg-transparent border-transparent hover:bg-[#121216] text-slate-300'
                          }`}
                        >
                          {/* Checkbox Icon */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleComplete(lesson.id);
                            }}
                            className="mt-0.5 flex-shrink-0 text-slate-400 hover:text-emerald-400 transition-colors"
                          >
                            {isCompleted ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 fill-emerald-400/20" />
                            ) : (
                              <Circle className="w-4 h-4 text-slate-600 group-hover:text-slate-400" />
                            )}
                          </button>

                          {/* Lesson Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1 mb-0.5">
                              <span
                                className={`font-medium truncate ${
                                  isCompleted ? 'text-slate-500 line-through' : 'text-slate-200'
                                }`}
                              >
                                {lesson.lessonNumber}. {lesson.title}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-[10px] text-slate-400">
                              <span className="flex items-center gap-0.5">
                                <Clock className="w-3 h-3 text-slate-500" />
                                {lesson.estimatedMinutes || 45}m
                              </span>
                              {notes[lesson.id] && (
                                <span className="text-indigo-400 flex items-center gap-0.5">
                                  <FileText className="w-2.5 h-2.5" /> Note
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Sidebar Footer Actions */}
        <div className="p-3 bg-[#0A0A0C] border-t border-[#18181b] flex items-center justify-between gap-2">
          <button
            onClick={onOpenCodeViewer}
            className="flex-1 text-xs font-medium py-2 px-2.5 rounded-lg bg-[#121216] hover:bg-[#1c1c24] border border-[#27272a] text-indigo-300 hover:text-white flex items-center justify-center gap-1.5 transition-colors"
            title="View Standalone FastAPI and Vanilla JS code files"
          >
            <Code2 className="w-3.5 h-3.5" />
            <span className="truncate">View Code</span>
          </button>
          <button
            onClick={onResetRoadmap}
            className="text-xs font-medium py-2 px-3 rounded-lg bg-red-950/30 hover:bg-red-600/20 border border-red-500/30 hover:border-red-500/50 text-red-400 hover:text-red-300 transition-all flex items-center gap-1.5 shadow-sm"
            title="Delete current roadmap and make a new one"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="whitespace-nowrap">Delete & New</span>
          </button>
        </div>
      </aside>

      {/* =========================================================================
          MAIN AREA: LESSON CONTENT & YOUTUBE VIDEO (Dual-Pane Component 2)
          ========================================================================= */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-6 overflow-y-auto">
        {activeLesson && activeWeek ? (
          <>
            {/* Top Navigation & Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#18181b]">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-purple-500/15 border border-purple-500/20 text-purple-300">
                  Week {activeWeek.weekNumber}
                </span>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/20 text-indigo-300">
                  Lesson {activeLesson.lessonNumber}
                </span>
                <span className="text-xs text-slate-400 hidden sm:inline">
                  {activeWeek.title}
                </span>
              </div>

              {/* Action Controls */}
              <div className="flex items-center gap-2 sm:gap-3">
                {/* Mark as Complete Checkbox Toggle */}
                <label className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-300 cursor-pointer select-none bg-[#0A0A0C] border border-[#18181b] hover:border-slate-600 px-3 py-1.5 rounded-xl transition-all">
                  <input
                    type="checkbox"
                    checked={isCurrentCompleted}
                    onChange={() => onToggleComplete(activeLesson.id)}
                    className="w-4 h-4 text-indigo-600 bg-slate-900 border-slate-700 rounded focus:ring-indigo-500 cursor-pointer"
                  />
                  <span>Mark as Complete</span>
                </label>

                {/* Prev / Next Buttons */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={handlePrev}
                    disabled={currentIndex === 0}
                    className="p-1.5 rounded-lg bg-[#0A0A0C] border border-[#18181b] hover:bg-[#121216] disabled:opacity-30 disabled:cursor-not-allowed text-slate-300 transition-colors"
                    title="Previous Lesson"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleNext}
                    disabled={currentIndex === allLessons.length - 1}
                    className="p-1.5 rounded-lg bg-[#0A0A0C] border border-[#18181b] hover:bg-[#121216] disabled:opacity-30 disabled:cursor-not-allowed text-slate-300 transition-colors"
                    title="Next Lesson"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Lesson Title & Overview */}
            <div className="space-y-2">
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
                {activeLesson.title}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-indigo-400" />
                  Estimated Study Time: <strong className="text-slate-200">{activeLesson.estimatedMinutes || 45} Minutes</strong>
                </span>
                <span className="flex items-center gap-1.5 font-mono text-indigo-300 bg-[#0A0A0C] px-2.5 py-0.5 rounded-md border border-[#18181b]">
                  <Zap className="w-3 h-3 text-amber-400" />
                  Keyword: "{activeLesson.search_keyword}"
                </span>
              </div>
            </div>

            {/* Multi-Format Study Resource Hub (YouTube, Official Docs, Certified Courses, Interactive Labs) */}
            <StudyResourceHub
              lesson={activeLesson}
              targetRole={roadmap.targetRole}
              level={roadmap.level}
              youtubeApiKey={youtubeApiKey}
              isCompleted={isCurrentCompleted}
              onToggleComplete={() => onToggleComplete(activeLesson.id)}
            />

            {/* Syllabus Details & Notes Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
              {/* Left 2 Cols: Description, Concepts, Hands-on Task */}
              <div className="lg:col-span-2 space-y-5">
                {/* Description */}
                <div className="bg-[#0A0A0C] border border-[#18181b] rounded-2xl p-5 space-y-3">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                    <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
                    Lesson Syllabus & Concepts
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {activeLesson.description}
                  </p>

                  {/* Core Concepts List */}
                  {activeLesson.keyConcepts && activeLesson.keyConcepts.length > 0 && (
                    <div className="pt-2">
                      <h4 className="text-xs font-semibold text-slate-400 mb-2">Key Takeaways:</h4>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {activeLesson.keyConcepts.map((concept, idx) => (
                          <li
                            key={idx}
                            className="flex items-center gap-2 text-xs text-slate-300 bg-[#050507] p-2.5 rounded-xl border border-[#18181b]"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 flex-shrink-0" />
                            <span>{concept}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Practice Task */}
                {activeLesson.practiceTask && (
                  <div className="bg-gradient-to-r from-indigo-950/30 to-purple-950/20 border border-indigo-500/30 rounded-2xl p-5 space-y-2">
                    <div className="flex items-center gap-2 text-indigo-300 text-xs font-bold uppercase tracking-wider">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                      Hands-on Practice Task
                    </div>
                    <p className="text-sm text-indigo-100 font-medium">
                      {activeLesson.practiceTask}
                    </p>
                  </div>
                )}
              </div>

              {/* Right Col: Interactive Study Notes */}
              <div className="bg-[#0A0A0C] border border-[#18181b] rounded-2xl p-5 flex flex-col space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                    <FileText className="w-3.5 h-3.5 text-indigo-400" />
                    My Lesson Notes
                  </h3>
                  <span className="text-[10px] text-emerald-400 font-mono">Auto-saved</span>
                </div>
                <textarea
                  value={notes[activeLesson.id] || ''}
                  onChange={(e) => onUpdateNote(activeLesson.id, e.target.value)}
                  placeholder="Record insights, code snippets, or timestamp markers for this lesson..."
                  className="w-full flex-1 min-h-[180px] bg-[#050507] border border-[#18181b] focus:border-indigo-500 rounded-xl p-3 text-xs text-slate-200 placeholder-slate-600 outline-none resize-y transition-all"
                />
              </div>
            </div>
          </>
        ) : (
          <div className="p-12 text-center text-slate-500">
            <BookOpen className="w-12 h-12 text-slate-700 mx-auto mb-3" />
            <p>Select a lesson from the sidebar to view syllabus and video tutorial.</p>
          </div>
        )}
      </main>
    </div>
  );
};
