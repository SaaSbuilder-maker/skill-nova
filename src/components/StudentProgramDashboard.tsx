import React, { useState } from 'react';
import {
  Target,
  Flame,
  CheckCircle2,
  PlayCircle,
  Clock,
  Calendar,
  Award,
  Sparkles,
  ArrowRight,
  TrendingUp,
  RotateCcw,
  BookOpen,
  Check,
  ChevronRight,
  FileText,
  Zap,
  BarChart3,
  Layers,
} from 'lucide-react';
import { Roadmap, Lesson, Week, StudentConsistencyState } from '../types';

interface StudentProgramDashboardProps {
  roadmap: Roadmap;
  completedLessonIds: string[];
  activeLessonId: string;
  onSelectLesson: (lessonId: string) => void;
  onToggleComplete: (lessonId: string) => void;
  notes: Record<string, string>;
  consistency: StudentConsistencyState;
  onLogStudySession: (minutes: number) => void;
  onSwitchToStudyHub: () => void;
  onResetRoadmap: () => void;
}

export const StudentProgramDashboard: React.FC<StudentProgramDashboardProps> = ({
  roadmap,
  completedLessonIds,
  activeLessonId,
  onSelectLesson,
  onToggleComplete,
  notes,
  consistency,
  onLogStudySession,
  onSwitchToStudyHub,
  onResetRoadmap,
}) => {
  const [filterFinished, setFilterFinished] = useState<'all' | 'with-notes'>('all');

  // Flatten all lessons
  const allLessons: { lesson: Lesson; week: Week }[] = [];
  roadmap.weeks.forEach((w) => {
    w.lessons.forEach((l) => {
      allLessons.push({ lesson: l, week: w });
    });
  });

  const totalLessons = allLessons.length;
  const completedCount = completedLessonIds.length;
  const progressPercent = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  // Active current lesson
  const currentItem = allLessons.find((item) => item.lesson.id === activeLessonId) || allLessons[0];
  const activeLesson = currentItem?.lesson;
  const activeWeek = currentItem?.week;
  const isActiveCompleted = activeLesson ? completedLessonIds.includes(activeLesson.id) : false;

  // Finished lessons
  const finishedLessons = allLessons.filter((item) => completedLessonIds.includes(item.lesson.id));
  const filteredFinished =
    filterFinished === 'with-notes'
      ? finishedLessons.filter((item) => notes[item.lesson.id]?.trim())
      : finishedLessons;

  // Next upcoming lessons (not completed yet, after active)
  const remainingLessons = allLessons.filter((item) => !completedLessonIds.includes(item.lesson.id));

  // Calculate hours finished
  const completedMinutes = finishedLessons.reduce(
    (acc, curr) => acc + (curr.lesson.estimatedMinutes || 45),
    0
  );
  const completedHours = (completedMinutes / 60).toFixed(1);
  const totalEstimatedHours =
    roadmap.totalEstimatedHours ||
    Math.round(allLessons.reduce((acc, curr) => acc + (curr.lesson.estimatedMinutes || 45), 0) / 60);

  // Generate 14-day activity blocks for heatmap
  const today = new Date();
  const past14Days: Array<{ dateStr: string; dayLabel: string; isToday: boolean; hasStudied: boolean; lessonsDone: number }> = [];

  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(today.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const isToday = i === 0;
    const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short' });
    const log = consistency.studyLogs[dateStr];
    const hasStudied = !!log && (log.completedLessonCount > 0 || log.minutesSpent > 0);
    const lessonsDone = log?.completedLessonCount || 0;

    past14Days.push({
      dateStr,
      dayLabel,
      isToday,
      hasStudied,
      lessonsDone,
    });
  }

  const handleResumeActiveLesson = () => {
    if (activeLesson) {
      onSelectLesson(activeLesson.id);
      onSwitchToStudyHub();
    }
  };

  const handleOpenLesson = (lessonId: string) => {
    onSelectLesson(lessonId);
    onSwitchToStudyHub();
  };

  return (
    <div className="w-full flex-1 max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      {/* 1. Student Goal Banner */}
      <div className="bg-gradient-to-r from-[#0E0E14] via-[#0A0A0C] to-[#0E0E14] border border-[#1c1c24] rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="absolute left-1/3 bottom-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold tracking-wide uppercase">
                <Target className="w-3.5 h-3.5" />
                Student Goal: {roadmap.targetRole}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#181820] text-slate-400 border border-[#27272a] text-xs font-medium">
                {roadmap.level} Level
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#181820] text-slate-400 border border-[#27272a] text-xs font-medium flex items-center gap-1">
                <Calendar className="w-3 h-3 text-slate-500" />
                {roadmap.timeline}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
              {roadmap.title}
            </h1>

            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              {roadmap.summary}
            </p>
          </div>

          {/* Quick Action to Study Hub */}
          <div className="flex flex-col sm:flex-row md:flex-col gap-3 flex-shrink-0">
            <button
              onClick={handleResumeActiveLesson}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold shadow-lg shadow-indigo-600/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <PlayCircle className="w-4 h-4" />
              <span>Resume Current Lesson</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>

            <button
              onClick={onResetRoadmap}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#121216] hover:bg-[#1c1c24] border border-[#27272a] text-slate-400 hover:text-slate-200 text-xs font-semibold transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Change Goal / Syllabus</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Key Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Metric 1: Overall Progress */}
        <div className="bg-[#0A0A0C] border border-[#18181b] rounded-2xl p-4 sm:p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Course Finished</span>
            <Award className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-white font-mono">
              {progressPercent}%
            </span>
            <span className="text-xs text-slate-400">
              ({completedCount}/{totalLessons} topics)
            </span>
          </div>
          <div className="w-full h-1.5 bg-[#18181b] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Metric 2: Daily Consistency & Streak */}
        <div className="bg-[#0A0A0C] border border-[#18181b] rounded-2xl p-4 sm:p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Daily Streak</span>
            <Flame className="w-4 h-4 text-amber-400 animate-pulse" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-white font-mono">
              {consistency.currentStreak}
            </span>
            <span className="text-xs text-amber-400 font-semibold">Days Streak 🔥</span>
          </div>
          <p className="text-[11px] text-slate-400">
            Best streak: <strong className="text-slate-300 font-mono">{consistency.longestStreak} days</strong>
          </p>
        </div>

        {/* Metric 3: Time Mastered */}
        <div className="bg-[#0A0A0C] border border-[#18181b] rounded-2xl p-4 sm:p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Hours Studied</span>
            <Clock className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-white font-mono">
              {completedHours}h
            </span>
            <span className="text-xs text-slate-400">
              / ~{totalEstimatedHours}h target
            </span>
          </div>
          <p className="text-[11px] text-slate-400">
            Pace: <strong className="text-slate-300">{roadmap.dailyTime}</strong> / day
          </p>
        </div>

        {/* Metric 4: Weeks Completed */}
        <div className="bg-[#0A0A0C] border border-[#18181b] rounded-2xl p-4 sm:p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Modules Mastery</span>
            <Layers className="w-4 h-4 text-purple-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-white font-mono">
              {roadmap.weeks.filter((w) => w.lessons.every((l) => completedLessonIds.includes(l.id))).length}
            </span>
            <span className="text-xs text-slate-400">
              / {roadmap.totalWeeks} weeks 100%
            </span>
          </div>
          <p className="text-[11px] text-slate-400">
            Language: <strong className="text-slate-300">{roadmap.language}</strong>
          </p>
        </div>
      </div>

      {/* 3. Main Grid: Current Learning Topic (Left) & Daily Consistency Heatmap (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Current Learning Topic Focus (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Current Topic Card */}
          <div className="bg-[#0A0A0C] border border-indigo-500/30 rounded-3xl p-6 space-y-4 shadow-xl relative overflow-hidden">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-indigo-400 fill-indigo-400" />
                  Currently Learning
                </span>
                {activeWeek && (
                  <span className="text-xs font-semibold text-slate-400">
                    Week {activeWeek.weekNumber}: {activeWeek.title}
                  </span>
                )}
              </div>

              <span className="text-xs text-slate-400 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                ~{activeLesson?.estimatedMinutes || 45} mins
              </span>
            </div>

            {activeLesson ? (
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-white leading-snug">
                    Lesson {activeLesson.lessonNumber}: {activeLesson.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">
                    {activeLesson.description}
                  </p>
                </div>

                {/* Key Concepts Tags */}
                {activeLesson.keyConcepts && activeLesson.keyConcepts.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      Core Concepts:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {activeLesson.keyConcepts.map((concept, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-0.5 rounded-lg bg-[#14141c] text-indigo-300 border border-[#272738] text-xs font-medium"
                        >
                          {concept}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Practice Task */}
                {activeLesson.practiceTask && (
                  <div className="bg-[#050507] border border-[#1c1c24] rounded-2xl p-4 space-y-1.5">
                    <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-emerald-400" />
                      Hands-on Practice Task:
                    </span>
                    <p className="text-xs text-slate-300">
                      {activeLesson.practiceTask}
                    </p>
                  </div>
                )}

                {/* Student Saved Note for this lesson (if any) */}
                {notes[activeLesson.id] && (
                  <div className="bg-[#121218] border border-[#272738] rounded-2xl p-3.5 space-y-1 text-xs">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <FileText className="w-3 h-3 text-indigo-400" />
                      Your Study Notes:
                    </span>
                    <p className="text-slate-200 line-clamp-2">
                      {notes[activeLesson.id]}
                    </p>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    onClick={handleResumeActiveLesson}
                    className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-bold shadow-md shadow-indigo-600/30 transition-all hover:scale-[1.01]"
                  >
                    <PlayCircle className="w-4 h-4" />
                    <span>Watch Video & Study Resources</span>
                  </button>

                  <button
                    onClick={() => onToggleComplete(activeLesson.id)}
                    className={`px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold transition-all border flex items-center gap-2 ${
                      isActiveCompleted
                        ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-600/30'
                        : 'bg-[#121216] text-slate-300 border-[#27272a] hover:text-white hover:bg-[#181820]'
                    }`}
                  >
                    <CheckCircle2 className={`w-4 h-4 ${isActiveCompleted ? 'text-emerald-400' : 'text-slate-500'}`} />
                    <span>{isActiveCompleted ? 'Finished ✓' : 'Mark as Finished'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center text-slate-400">
                Select a lesson to begin learning.
              </div>
            )}
          </div>

          {/* Next Upcoming Lessons List Preview */}
          <div className="bg-[#0A0A0C] border border-[#18181b] rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-400" />
                <span>Next Upcoming Lessons in Queue ({remainingLessons.length})</span>
              </h3>
              <button
                onClick={onSwitchToStudyHub}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
              >
                <span>Full Syllabus</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2">
              {remainingLessons.slice(0, 4).map((item) => (
                <div
                  key={item.lesson.id}
                  onClick={() => handleOpenLesson(item.lesson.id)}
                  className="p-3.5 bg-[#050507] hover:bg-[#121216] border border-[#18181b] hover:border-indigo-500/30 rounded-2xl flex items-center justify-between gap-3 cursor-pointer transition-all group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-[#121216] border border-[#27272a] flex items-center justify-center text-xs font-bold text-slate-400 group-hover:text-indigo-400 group-hover:border-indigo-500/40 transition-colors">
                      {item.lesson.lessonNumber}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xs sm:text-sm font-semibold text-white truncate group-hover:text-indigo-300 transition-colors">
                        {item.lesson.title}
                      </h4>
                      <p className="text-[11px] text-slate-500 truncate">
                        Week {item.week.weekNumber} • ~{item.lesson.estimatedMinutes} mins
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenLesson(item.lesson.id);
                    }}
                    className="p-2 rounded-xl bg-[#121216] group-hover:bg-indigo-600 text-slate-400 group-hover:text-white transition-all flex-shrink-0"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Daily Consistency Tracker & Finished Topics Archive (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Daily Consistency & Habit Tracker Card */}
          <div className="bg-[#0A0A0C] border border-[#18181b] rounded-3xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm sm:text-base font-bold text-white">
                  Daily Study Consistency
                </h3>
              </div>
              <span className="text-xs font-mono font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded-full">
                {consistency.currentStreak} Day Streak
              </span>
            </div>

            <p className="text-xs text-slate-400">
              Study daily to build muscle memory and stay on schedule for {roadmap.targetRole}.
            </p>

            {/* 14-Day Activity Heatmap */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>14-Day Habit Activity</span>
                <span>Active vs Inactive</span>
              </div>

              <div className="grid grid-cols-7 gap-2">
                {past14Days.map((day, idx) => (
                  <div
                    key={idx}
                    className={`p-2 rounded-xl border flex flex-col items-center justify-center transition-all ${
                      day.hasStudied
                        ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300 font-bold shadow-sm'
                        : day.isToday
                        ? 'bg-[#181824] border-indigo-500/50 text-indigo-300 ring-1 ring-indigo-500/40'
                        : 'bg-[#050507] border-[#18181b] text-slate-600'
                    }`}
                    title={`${day.dateStr}: ${day.hasStudied ? 'Studied' : 'No activity logged'}`}
                  >
                    <span className="text-[10px] uppercase font-mono">{day.dayLabel}</span>
                    <span className="text-xs mt-0.5">
                      {day.hasStudied ? '🔥' : day.isToday ? '•' : '○'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Consistency Booster button */}
            <div className="pt-2 border-t border-[#18181b] flex items-center justify-between">
              <span className="text-xs text-slate-400">
                Completed today? Keep streak alive:
              </span>
              <button
                onClick={() => onLogStudySession(30)}
                className="px-3 py-1.5 rounded-xl bg-[#14141c] hover:bg-[#1c1c28] border border-amber-500/30 text-amber-300 text-xs font-semibold transition-all hover:scale-[1.02] flex items-center gap-1.5"
              >
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span>+ Log 30m Study</span>
              </button>
            </div>
          </div>

          {/* Finished Topics Archive Card */}
          <div className="bg-[#0A0A0C] border border-[#18181b] rounded-3xl p-6 space-y-4 shadow-xl flex flex-col max-h-[600px]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <h3 className="text-sm sm:text-base font-bold text-white">
                  Finished Topics ({completedCount})
                </h3>
              </div>

              {/* Filter toggle */}
              <button
                onClick={() => setFilterFinished((prev) => (prev === 'all' ? 'with-notes' : 'all'))}
                className="text-[11px] text-slate-400 hover:text-indigo-300 font-semibold px-2 py-0.5 rounded-md bg-[#121216] border border-[#27272a]"
              >
                {filterFinished === 'all' ? 'Filter: Notes' : 'Show All'}
              </button>
            </div>

            {filteredFinished.length > 0 ? (
              <div className="flex-1 overflow-y-auto space-y-2 pr-1 divide-y divide-[#18181b]">
                {filteredFinished.map((item) => (
                  <div
                    key={item.lesson.id}
                    className="pt-2.5 pb-1 space-y-1.5 group"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                        <h4 className="text-xs sm:text-sm font-semibold text-slate-200 truncate">
                          L{item.lesson.lessonNumber}: {item.lesson.title}
                        </h4>
                      </div>

                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <button
                          onClick={() => handleOpenLesson(item.lesson.id)}
                          className="text-[11px] px-2 py-1 rounded-lg bg-[#121216] hover:bg-indigo-600 text-slate-400 hover:text-white transition-all font-medium"
                          title="Review this lesson in Study Hub"
                        >
                          Review
                        </button>
                        <button
                          onClick={() => onToggleComplete(item.lesson.id)}
                          className="text-[10px] text-slate-500 hover:text-red-400 p-1"
                          title="Unmark completed"
                        >
                          ✕
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 pl-6">
                      <span>Week {item.week.weekNumber}</span>
                      {notes[item.lesson.id] && (
                        <span className="text-indigo-400 font-medium flex items-center gap-1">
                          <FileText className="w-3 h-3" />
                          Note attached
                        </span>
                      )}
                    </div>

                    {notes[item.lesson.id] && (
                      <p className="text-[11px] text-slate-400 bg-[#050507] p-2 rounded-xl border border-[#18181b] ml-6 line-clamp-2">
                        "{notes[item.lesson.id]}"
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 bg-[#050507] border border-[#18181b] rounded-2xl text-center space-y-2">
                <Award className="w-8 h-8 text-slate-600 mx-auto" />
                <p className="text-xs text-slate-400">
                  {completedCount === 0
                    ? 'No topics completed yet. Watch a video or finish a practice task to record your first achievement!'
                    : 'No completed topics with notes found.'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
