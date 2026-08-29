import React, { useState } from 'react';
import { UserCourseRecord } from '../types';
import {
  BookOpen,
  Plus,
  Trash2,
  Play,
  Calendar,
  Clock,
  CheckCircle2,
  Layers,
  Sparkles,
  Search,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';

interface CourseManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  courses: UserCourseRecord[];
  activeCourseId?: string;
  onSelectCourse: (course: UserCourseRecord) => void;
  onDeleteCourse: (courseId: string) => void;
  onCreateNewCourse: () => void;
}

export const CourseManagerModal: React.FC<CourseManagerModalProps> = ({
  isOpen,
  onClose,
  courses,
  activeCourseId,
  onSelectCourse,
  onDeleteCourse,
  onCreateNewCourse,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [courseToDelete, setCourseToDelete] = useState<string | null>(null);

  if (!isOpen) return null;

  const filteredCourses = courses.filter(
    (c) =>
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.targetRole.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.language.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-[#0D0D14] border border-[#232332] rounded-3xl p-6 sm:p-7 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#1E1E2C] flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">
                My Enrolled Courses & Roadmaps
              </h2>
              <p className="text-xs text-slate-400">
                Switch between your active study curricula or start a new technical specialization.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded-xl bg-[#151522] text-slate-400 hover:text-white border border-[#272738] text-xs font-semibold"
          >
            Close
          </button>
        </div>

        {/* Top Controls: Search & New Roadmap */}
        <div className="py-4 flex flex-col sm:flex-row gap-3 items-center justify-between flex-shrink-0">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search courses or roles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#141420] border border-[#272738] rounded-xl pl-9 pr-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <button
            onClick={() => {
              onClose();
              onCreateNewCourse();
            }}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/20 transition-all flex-shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Generate New Course</span>
          </button>
        </div>

        {/* Courses List */}
        <div className="overflow-y-auto space-y-3 pr-1 flex-grow">
          {filteredCourses.length === 0 ? (
            <div className="text-center py-12 px-4 border border-dashed border-[#232332] rounded-2xl">
              <Sparkles className="w-8 h-8 text-indigo-400/50 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-300">
                {searchQuery ? 'No matching courses found' : 'No courses saved yet'}
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Generate an AI-tailored study roadmap or select one of our curated templates to begin learning.
              </p>
              <button
                onClick={() => {
                  onClose();
                  onCreateNewCourse();
                }}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Your First Roadmap</span>
              </button>
            </div>
          ) : (
            filteredCourses.map((course) => {
              const isActive = course.id === activeCourseId;
              const percent =
                course.totalLessonsCount > 0
                  ? Math.round((course.completedLessonsCount / course.totalLessonsCount) * 100)
                  : 0;

              return (
                <div
                  key={course.id}
                  className={`p-4 rounded-2xl border transition-all ${
                    isActive
                      ? 'bg-[#151524] border-indigo-500/50 shadow-md shadow-indigo-500/10'
                      : 'bg-[#101018] border-[#222232] hover:border-[#333346]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-grow">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-0.5 rounded-md bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-[10px] font-bold">
                          {course.targetRole}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 text-[10px] font-medium">
                          {course.level}
                        </span>
                        {isActive && (
                          <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            Currently Active
                          </span>
                        )}
                      </div>

                      <h3 className="text-sm font-bold text-white mt-1.5 tracking-tight">
                        {course.title}
                      </h3>

                      <div className="flex items-center gap-4 text-[11px] text-slate-400 mt-2">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                          {course.totalWeeks} Weeks ({course.timeline})
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-purple-400" />
                          {course.dailyTime} / day
                        </span>
                        <span className="flex items-center gap-1 text-slate-400">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          {course.completedLessonsCount} / {course.totalLessonsCount} lessons
                        </span>
                      </div>

                      {/* Progress Bar */}
                      <div className="mt-3">
                        <div className="flex items-center justify-between text-[11px] mb-1">
                          <span className="text-slate-400">Curriculum Progress</span>
                          <span className="font-mono text-indigo-300 font-bold">{percent}%</span>
                        </div>
                        <div className="w-full bg-[#1A1A28] rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-indigo-500 to-emerald-400 h-full transition-all duration-300"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-col sm:flex-row items-center gap-1.5 flex-shrink-0">
                      {!isActive && (
                        <button
                          onClick={() => {
                            onSelectCourse(course);
                            onClose();
                          }}
                          className="px-3 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/30 text-xs font-bold flex items-center gap-1 transition-all"
                        >
                          <Play className="w-3.5 h-3.5" />
                          <span>Switch</span>
                        </button>
                      )}

                      <button
                        onClick={() => {
                          if (courseToDelete === course.id) {
                            onDeleteCourse(course.id);
                            setCourseToDelete(null);
                          } else {
                            setCourseToDelete(course.id);
                            setTimeout(() => setCourseToDelete(null), 4000);
                          }
                        }}
                        className={`p-2 rounded-xl border text-xs font-semibold transition-all ${
                          courseToDelete === course.id
                            ? 'bg-rose-600 text-white border-rose-500'
                            : 'bg-[#151522] text-slate-400 hover:text-rose-400 border-[#272738] hover:border-rose-500/30'
                        }`}
                        title={
                          courseToDelete === course.id
                            ? 'Click again to confirm deletion'
                            : 'Delete course'
                        }
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {courseToDelete === course.id && (
                    <div className="mt-2 text-[11px] text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg p-2 flex items-center justify-between">
                      <span>Click the trash icon again to permanently remove this course.</span>
                      <button
                        onClick={() => setCourseToDelete(null)}
                        className="text-slate-400 hover:text-white underline text-[10px]"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
