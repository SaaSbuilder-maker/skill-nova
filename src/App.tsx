import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Code2,
  RotateCcw,
  BookOpen,
  CheckCircle,
  Trash2,
  Target,
  Flame,
  LayoutDashboard,
  User as UserIcon,
  LogIn,
  LogOut,
  FolderKanban,
  Cloud,
  Check,
  ChevronDown,
} from 'lucide-react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { auth } from './lib/firebase';
import {
  syncUserProfile,
  saveUserCourse,
  getUserCourses,
  getCourseProgress,
  deleteUserCourse,
  saveStudentConsistency,
  getStudentConsistency,
} from './lib/firestoreService';
import {
  Roadmap,
  StudyPreferences,
  ProgressState,
  StudentConsistencyState,
  DailyStudyLog,
  UserCourseRecord,
  UserProfile,
} from './types';
import { SAMPLE_ROADMAPS } from './data/sampleRoadmaps';
import { OnboardingForm } from './components/OnboardingForm';
import { LandingPage } from './components/LandingPage';
import { Dashboard } from './components/Dashboard';
import { StudentProgramDashboard } from './components/StudentProgramDashboard';
import { CodeViewerModal } from './components/CodeViewerModal';
import { DeleteRoadmapModal } from './components/DeleteRoadmapModal';
import { BrandLogo } from './components/UniconLogo';
import { AuthModal } from './components/AuthModal';
import { CourseManagerModal } from './components/CourseManagerModal';

const LOCAL_STORAGE_KEYS = {
  ROADMAP: 'ai_study_platform_roadmap',
  COMPLETED: 'ai_study_platform_completed_ids',
  ACTIVE_LESSON: 'ai_study_platform_active_lesson',
  NOTES: 'ai_study_platform_notes',
  CONSISTENCY: 'ai_study_platform_consistency',
  ACTIVE_VIEW: 'ai_study_platform_active_view',
};

const getTodayDateStr = () => new Date().toISOString().split('T')[0];
const getYesterdayDateStr = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split('T')[0];
};

export default function App() {
  // Auth state
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [isUserMenuOpen, setIsUserMenuOpen] = useState<boolean>(false);

  // Student Courses state
  const [enrolledCourses, setEnrolledCourses] = useState<UserCourseRecord[]>([]);
  const [isCourseModalOpen, setIsCourseModalOpen] = useState<boolean>(false);
  const [cloudSyncStatus, setCloudSyncStatus] = useState<'saved' | 'syncing' | 'idle'>('idle');

  // Active Course and Progress
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [activeCourseId, setActiveCourseId] = useState<string>('');
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([]);
  const [activeLessonId, setActiveLessonId] = useState<string>('');
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [activeView, setActiveView] = useState<'study-hub' | 'student-program'>('student-program');
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(false);

  const [consistency, setConsistency] = useState<StudentConsistencyState>({
    currentStreak: 1,
    longestStreak: 1,
    lastStudyDate: getTodayDateStr(),
    studyLogs: {
      [getTodayDateStr()]: {
        date: getTodayDateStr(),
        minutesSpent: 30,
        completedLessonCount: 0,
      },
    },
    dailyGoalMinutes: 45,
    startedAt: getTodayDateStr(),
  });

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isCodeModalOpen, setIsCodeModalOpen] = useState<boolean>(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);

  // 1. Listen for Firebase Auth changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setCurrentUser(firebaseUser);
      if (firebaseUser) {
        try {
          const profile = await syncUserProfile(firebaseUser);
          setUserProfile(profile);

          // Fetch student courses from Firestore
          const courses = await getUserCourses(firebaseUser.uid);
          setEnrolledCourses(courses);

          // Fetch student consistency
          const savedConsistency = await getStudentConsistency(firebaseUser.uid);
          if (savedConsistency) {
            setConsistency(savedConsistency);
          }

          // If student has an active course, load it
          if (courses.length > 0) {
            const initialCourse =
              courses.find((c) => c.id === profile.activeRoadmapId) || courses[0];
            setActiveCourseId(initialCourse.id);
            setRoadmap(initialCourse.roadmapData);

            const progress = await getCourseProgress(firebaseUser.uid, initialCourse.id);
            if (progress) {
              setCompletedLessonIds(progress.completedLessonIds || []);
              setNotes(progress.notes || {});
              if (progress.activeLessonId) {
                setActiveLessonId(progress.activeLessonId);
              } else if (initialCourse.roadmapData.weeks[0]?.lessons[0]) {
                setActiveLessonId(initialCourse.roadmapData.weeks[0].lessons[0].id);
              }
            }
          }
        } catch (err) {
          console.error('Error synchronizing student data with Firestore:', err);
        }
      } else {
        setUserProfile(null);
        setEnrolledCourses([]);
      }
    });

    return () => unsubscribe();
  }, []);

  // 2. Load fallback state from localStorage for guest usage
  useEffect(() => {
    if (!currentUser) {
      try {
        const savedRoadmap = localStorage.getItem(LOCAL_STORAGE_KEYS.ROADMAP);
        const savedCompleted = localStorage.getItem(LOCAL_STORAGE_KEYS.COMPLETED);
        const savedActive = localStorage.getItem(LOCAL_STORAGE_KEYS.ACTIVE_LESSON);
        const savedNotes = localStorage.getItem(LOCAL_STORAGE_KEYS.NOTES);
        const savedConsistency = localStorage.getItem(LOCAL_STORAGE_KEYS.CONSISTENCY);
        const savedView = localStorage.getItem(LOCAL_STORAGE_KEYS.ACTIVE_VIEW);

        if (savedRoadmap) {
          const parsedRoadmap: Roadmap = JSON.parse(savedRoadmap);
          setRoadmap(parsedRoadmap);

          if (savedCompleted) {
            setCompletedLessonIds(JSON.parse(savedCompleted));
          }

          if (savedActive) {
            setActiveLessonId(savedActive);
          } else if (parsedRoadmap.weeks[0]?.lessons[0]) {
            setActiveLessonId(parsedRoadmap.weeks[0].lessons[0].id);
          }

          if (savedNotes) {
            setNotes(JSON.parse(savedNotes));
          }
        }

        if (savedConsistency) {
          setConsistency(JSON.parse(savedConsistency));
        }

        if (savedView === 'study-hub' || savedView === 'student-program') {
          setActiveView(savedView);
        }
      } catch (e) {
        console.warn('Failed to load initial state from localStorage', e);
      }
    }
  }, [currentUser]);

  const handleSwitchView = (view: 'study-hub' | 'student-program') => {
    setActiveView(view);
    localStorage.setItem(LOCAL_STORAGE_KEYS.ACTIVE_VIEW, view);
  };

  // Record study activity & update consistency streak
  const recordStudyActivity = async (minutes: number = 30, completedLesson: boolean = false) => {
    const today = getTodayDateStr();
    const yesterday = getYesterdayDateStr();

    let updatedState: StudentConsistencyState | null = null;

    setConsistency((prev) => {
      let streak = prev.currentStreak || 0;
      const lastDate = prev.lastStudyDate;

      if (!lastDate) {
        streak = 1;
      } else if (lastDate === today) {
        streak = Math.max(1, streak);
      } else if (lastDate === yesterday) {
        streak = streak + 1;
      } else {
        streak = 1;
      }

      const longest = Math.max(prev.longestStreak || 0, streak);

      const existingLog: DailyStudyLog = prev.studyLogs?.[today] || {
        date: today,
        minutesSpent: 0,
        completedLessonCount: 0,
      };

      const updatedLogs = {
        ...(prev.studyLogs || {}),
        [today]: {
          date: today,
          minutesSpent: existingLog.minutesSpent + minutes,
          completedLessonCount: existingLog.completedLessonCount + (completedLesson ? 1 : 0),
        },
      };

      const newState: StudentConsistencyState = {
        ...prev,
        currentStreak: streak,
        longestStreak: longest,
        lastStudyDate: today,
        studyLogs: updatedLogs,
      };

      updatedState = newState;
      localStorage.setItem(LOCAL_STORAGE_KEYS.CONSISTENCY, JSON.stringify(newState));
      return newState;
    });

    if (currentUser && updatedState) {
      try {
        await saveStudentConsistency(currentUser.uid, updatedState);
      } catch (e) {
        console.warn('Could not sync consistency to cloud:', e);
      }
    }
  };

  // Sync / save roadmap to cloud (or local storage)
  const saveRoadmapToStorage = async (newRoadmap: Roadmap) => {
    setRoadmap(newRoadmap);
    setCompletedLessonIds([]);
    setNotes({});

    const initialId = newRoadmap.weeks[0]?.lessons[0]?.id || '';
    setActiveLessonId(initialId);

    setActiveView('student-program');
    localStorage.setItem(LOCAL_STORAGE_KEYS.ACTIVE_VIEW, 'student-program');
    setIsOnboardingOpen(false);

    // Save locally
    localStorage.setItem(LOCAL_STORAGE_KEYS.ROADMAP, JSON.stringify(newRoadmap));
    localStorage.setItem(LOCAL_STORAGE_KEYS.COMPLETED, JSON.stringify([]));
    localStorage.setItem(LOCAL_STORAGE_KEYS.NOTES, JSON.stringify({}));
    localStorage.setItem(LOCAL_STORAGE_KEYS.ACTIVE_LESSON, initialId);

    // Sync to Cloud Firestore if student is signed in
    if (currentUser) {
      try {
        setCloudSyncStatus('syncing');
        const courseId = await saveUserCourse(
          currentUser.uid,
          newRoadmap,
          {
            completedLessonIds: [],
            notes: {},
            activeLessonId: initialId,
          }
        );
        setActiveCourseId(courseId);

        // Refresh courses list
        const updatedList = await getUserCourses(currentUser.uid);
        setEnrolledCourses(updatedList);
        setCloudSyncStatus('saved');
        setTimeout(() => setCloudSyncStatus('idle'), 2500);
      } catch (err) {
        console.error('Failed to sync course to Firestore:', err);
        setCloudSyncStatus('idle');
      }
    }

    // Initialize consistency
    recordStudyActivity(20, false);
  };

  // Handle Generating New Roadmap
  const handleGenerateRoadmap = async (prefs: StudyPreferences) => {
    setIsLoading(true);

    try {
      const res = await fetch('/generate-roadmap', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(prefs),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Server responded with status ${res.status}`);
      }

      const resData = await res.json();
      const generated = resData.data || resData;

      if (!generated || !generated.weeks || !Array.isArray(generated.weeks)) {
        throw new Error('Invalid roadmap structure received from AI backend.');
      }

      await saveRoadmapToStorage(generated);
    } catch (error: any) {
      console.warn('Roadmap generation encountered issue, selecting matching fallback syllabus:', error);
      const roleLower = (prefs.targetRole || '').toLowerCase();
      let sampleKey = 'fullstack-web';
      if (
        roleLower.includes('ai') ||
        roleLower.includes('python') ||
        roleLower.includes('ml') ||
        roleLower.includes('data')
      ) {
        sampleKey = 'python-ai-engineer';
      }
      const sample = SAMPLE_ROADMAPS[sampleKey] || SAMPLE_ROADMAPS['fullstack-web'];
      await saveRoadmapToStorage({
        ...sample,
        title: `${prefs.targetRole} Study Roadmap`,
        targetRole: prefs.targetRole,
        timeline: prefs.timeline,
        dailyTime: prefs.dailyTime,
        language: prefs.language,
        level: prefs.currentLevel,
        summary: `A structured learning curriculum tailored for ${prefs.targetRole} with ${prefs.dailyTime}/day study pace in ${prefs.language}.`,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectSample = (sampleKey: string) => {
    const sample = SAMPLE_ROADMAPS[sampleKey];
    if (sample) {
      saveRoadmapToStorage(sample);
    }
  };

  const handleToggleComplete = async (lessonId: string) => {
    let updated: string[] = [];
    const isFinishing = !completedLessonIds.includes(lessonId);

    if (completedLessonIds.includes(lessonId)) {
      updated = completedLessonIds.filter((id) => id !== lessonId);
    } else {
      updated = [...completedLessonIds, lessonId];
    }

    setCompletedLessonIds(updated);
    localStorage.setItem(LOCAL_STORAGE_KEYS.COMPLETED, JSON.stringify(updated));

    if (isFinishing) {
      recordStudyActivity(45, true);
    }

    // Cloud sync
    if (currentUser && roadmap && activeCourseId) {
      try {
        setCloudSyncStatus('syncing');
        await saveUserCourse(
          currentUser.uid,
          roadmap,
          {
            completedLessonIds: updated,
            notes,
            activeLessonId,
          },
          activeCourseId
        );
        setCloudSyncStatus('saved');
        setTimeout(() => setCloudSyncStatus('idle'), 2000);
      } catch (e) {
        console.warn('Firestore progress sync issue:', e);
        setCloudSyncStatus('idle');
      }
    }
  };

  const handleSelectLesson = (lessonId: string) => {
    setActiveLessonId(lessonId);
    localStorage.setItem(LOCAL_STORAGE_KEYS.ACTIVE_LESSON, lessonId);
    recordStudyActivity(15, false);

    // Sync active lesson to cloud
    if (currentUser && roadmap && activeCourseId) {
      saveUserCourse(
        currentUser.uid,
        roadmap,
        {
          completedLessonIds,
          notes,
          activeLessonId: lessonId,
        },
        activeCourseId
      ).catch(() => {});
    }
  };

  const handleUpdateNote = (lessonId: string, note: string) => {
    const updatedNotes = { ...notes, [lessonId]: note };
    setNotes(updatedNotes);
    localStorage.setItem(LOCAL_STORAGE_KEYS.NOTES, JSON.stringify(updatedNotes));

    if (currentUser && roadmap && activeCourseId) {
      saveUserCourse(
        currentUser.uid,
        roadmap,
        {
          completedLessonIds,
          notes: updatedNotes,
          activeLessonId,
        },
        activeCourseId
      ).catch(() => {});
    }
  };

  const handleSelectCourseFromModal = async (course: UserCourseRecord) => {
    setActiveCourseId(course.id);
    setRoadmap(course.roadmapData);
    setActiveView('student-program');

    if (currentUser) {
      const progress = await getCourseProgress(currentUser.uid, course.id);
      if (progress) {
        setCompletedLessonIds(progress.completedLessonIds || []);
        setNotes(progress.notes || {});
        if (progress.activeLessonId) {
          setActiveLessonId(progress.activeLessonId);
        } else if (course.roadmapData.weeks[0]?.lessons[0]) {
          setActiveLessonId(course.roadmapData.weeks[0].lessons[0].id);
        }
      }
    }
  };

  const handleDeleteCourseFromModal = async (courseId: string) => {
    if (currentUser) {
      await deleteUserCourse(currentUser.uid, courseId);
      const updatedList = await getUserCourses(currentUser.uid);
      setEnrolledCourses(updatedList);

      if (activeCourseId === courseId) {
        if (updatedList.length > 0) {
          handleSelectCourseFromModal(updatedList[0]);
        } else {
          setRoadmap(null);
          setActiveCourseId('');
        }
      }
    }
  };

  const handleResetRoadmap = () => {
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDeleteRoadmap = async (clearNotesAndProgress: boolean) => {
    if (currentUser && activeCourseId) {
      await deleteUserCourse(currentUser.uid, activeCourseId);
      const updatedList = await getUserCourses(currentUser.uid);
      setEnrolledCourses(updatedList);
    }

    setRoadmap(null);
    setActiveCourseId('');
    setActiveLessonId('');
    setIsOnboardingOpen(false);
    localStorage.removeItem(LOCAL_STORAGE_KEYS.ROADMAP);
    localStorage.removeItem(LOCAL_STORAGE_KEYS.ACTIVE_LESSON);

    if (clearNotesAndProgress) {
      setCompletedLessonIds([]);
      setNotes({});
      localStorage.removeItem(LOCAL_STORAGE_KEYS.COMPLETED);
      localStorage.removeItem(LOCAL_STORAGE_KEYS.NOTES);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setIsUserMenuOpen(false);
    } catch (e) {
      console.error('Failed to sign out', e);
    }
  };

  const totalLessons = roadmap?.weeks.reduce((acc, w) => acc + w.lessons.length, 0) || 0;
  const completedCount = completedLessonIds.length;
  const progressPercent = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  return (
    <div className="min-h-screen flex flex-col bg-[#050507] text-slate-200 selection:bg-indigo-600 selection:text-white">
      {/* Top Application Header */}
      <header className="h-16 bg-[#0A0A0C] border-b border-[#18181b] flex items-center justify-between px-4 sm:px-6 sticky top-0 z-40">
        <div
          onClick={() => {
            if (!roadmap) setIsOnboardingOpen(false);
          }}
          className={`flex items-center gap-3 ${!roadmap ? 'cursor-pointer' : ''}`}
        >
          <BrandLogo size="md" withText subtitle="Student Learning Portal" />
        </div>

        {/* Header Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Cloud Sync Status Indicator */}
          {currentUser && cloudSyncStatus !== 'idle' && (
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-400 font-medium">
              <Cloud className="w-3.5 h-3.5 animate-pulse" />
              <span>{cloudSyncStatus === 'syncing' ? 'Syncing...' : 'Saved to Cloud'}</span>
            </div>
          )}

          {/* Enrolled Courses Manager Button */}
          {currentUser && (
            <button
              onClick={() => setIsCourseModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#121216] hover:bg-[#1c1c24] border border-[#27272a] text-slate-300 hover:text-white text-xs font-semibold transition-all hover:scale-[1.02]"
              title="Manage enrolled courses & study paths"
            >
              <FolderKanban className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden sm:inline">My Courses</span>
              {enrolledCourses.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-md bg-indigo-600 text-white text-[10px] font-bold">
                  {enrolledCourses.length}
                </span>
              )}
            </button>
          )}

          {/* Standalone Code Viewer Button */}
          <button
            onClick={() => setIsCodeModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#121216] hover:bg-[#1c1c24] border border-[#27272a] text-indigo-400 text-xs font-semibold transition-all hover:scale-[1.02]"
            title="View & Download standalone FastAPI and Vanilla JS code"
          >
            <Code2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">FastAPI & Vanilla Code</span>
            <span className="sm:hidden">Code</span>
          </button>

          {/* Delete Roadmap & Start New Goal Button (Visible when on Dashboard) */}
          {roadmap && (
            <button
              onClick={() => setIsDeleteModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-950/40 hover:bg-red-600/20 border border-red-500/30 hover:border-red-500/50 text-red-400 hover:text-red-300 text-xs font-semibold transition-all hover:scale-[1.02] shadow-sm"
              title="Delete current roadmap and create a new one"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Delete & Make New</span>
              <span className="sm:hidden">New Goal</span>
            </button>
          )}

          {/* Student Login / Profile Button */}
          {currentUser ? (
            <div className="relative">
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-xl bg-[#141420] hover:bg-[#1C1C2C] border border-[#272738] text-white text-xs font-semibold transition-all"
              >
                {currentUser.photoURL ? (
                  <img
                    src={currentUser.photoURL}
                    alt="Student avatar"
                    referrerPolicy="no-referrer"
                    className="w-6 h-6 rounded-full object-cover border border-indigo-500/40"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-[11px] font-bold">
                    {(currentUser.displayName || currentUser.email || 'S')[0].toUpperCase()}
                  </div>
                )}
                <span className="hidden md:inline max-w-[100px] truncate text-slate-200">
                  {currentUser.displayName || currentUser.email?.split('@')[0]}
                </span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {/* User Dropdown Menu */}
              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-[#0D0D14] border border-[#232332] rounded-2xl p-2 shadow-2xl z-50 animate-fadeIn">
                  <div className="px-3 py-2 border-b border-[#1C1C28] mb-1">
                    <p className="text-xs font-bold text-white truncate">
                      {currentUser.displayName || 'Student Account'}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">{currentUser.email}</p>
                  </div>

                  <button
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      setIsCourseModalOpen(true);
                    }}
                    className="w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-300 hover:text-white hover:bg-[#151522] transition-colors"
                  >
                    <FolderKanban className="w-4 h-4 text-indigo-400" />
                    <span>My Courses & Progress</span>
                  </button>

                  <button
                    onClick={handleSignOut}
                    className="w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors mt-1"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => {
                setAuthMode('signin');
                setIsAuthModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/20 transition-all hover:scale-[1.02]"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Student Login</span>
            </button>
          )}
        </div>
      </header>

      {/* When Roadmap exists: Primary Navigation Switcher (Student Program Dashboard vs Roadmap Study Hub) */}
      {roadmap && (
        <div className="bg-[#0A0A0C] border-b border-[#18181b] px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 sticky top-16 z-30 shadow-md">
          {/* View Switcher Tabs */}
          <div className="flex items-center gap-2 bg-[#050507] p-1 rounded-2xl border border-[#1c1c24]">
            <button
              onClick={() => handleSwitchView('student-program')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeView === 'student-program'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#121216]'
              }`}
            >
              <Target className="w-3.5 h-3.5" />
              <span>Student Program & Goal</span>
            </button>

            <button
              onClick={() => handleSwitchView('study-hub')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeView === 'study-hub'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#121216]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Roadmap & Study Hub</span>
            </button>
          </div>

          {/* Quick Stats Pill */}
          <div className="flex items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#050507] border border-[#18181b] text-slate-300">
              <span className="text-slate-400">Goal:</span>
              <strong className="text-indigo-400 font-semibold">{roadmap.targetRole}</strong>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#050507] border border-[#18181b] text-slate-300">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              <span className="font-mono font-bold text-amber-400">{consistency.currentStreak}</span>
              <span className="text-slate-400 text-[11px]">Day Streak</span>
            </div>

            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#050507] border border-[#18181b] text-slate-300">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span className="font-mono font-bold text-emerald-400">{progressPercent}%</span>
              <span className="text-slate-400 text-[11px]">
                ({completedCount}/{totalLessons})
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      {roadmap ? (
        activeView === 'student-program' ? (
          <main className="flex-1 pb-12">
            <StudentProgramDashboard
              roadmap={roadmap}
              completedLessonIds={completedLessonIds}
              activeLessonId={activeLessonId}
              onSelectLesson={handleSelectLesson}
              onToggleComplete={handleToggleComplete}
              notes={notes}
              consistency={consistency}
              onLogStudySession={(mins) => recordStudyActivity(mins, false)}
              onSwitchToStudyHub={() => handleSwitchView('study-hub')}
              onResetRoadmap={handleResetRoadmap}
            />
          </main>
        ) : (
          <Dashboard
            roadmap={roadmap}
            completedLessonIds={completedLessonIds}
            activeLessonId={activeLessonId}
            onSelectLesson={handleSelectLesson}
            onToggleComplete={handleToggleComplete}
            notes={notes}
            onUpdateNote={handleUpdateNote}
            onResetRoadmap={handleResetRoadmap}
            onOpenCodeViewer={() => setIsCodeModalOpen(true)}
          />
        )
      ) : isOnboardingOpen ? (
        <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
          <OnboardingForm
            onGenerate={handleGenerateRoadmap}
            isLoading={isLoading}
            onSelectSample={handleSelectSample}
            onBack={() => setIsOnboardingOpen(false)}
          />
        </main>
      ) : (
        <main className="flex-1 flex flex-col items-center justify-center">
          <LandingPage
            onGetStarted={() => setIsOnboardingOpen(true)}
            onSelectSample={handleSelectSample}
          />
        </main>
      )}

      {/* Modals */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authMode}
      />

      <CourseManagerModal
        isOpen={isCourseModalOpen}
        onClose={() => setIsCourseModalOpen(false)}
        courses={enrolledCourses}
        activeCourseId={activeCourseId}
        onSelectCourse={handleSelectCourseFromModal}
        onDeleteCourse={handleDeleteCourseFromModal}
        onCreateNewCourse={() => {
          setIsOnboardingOpen(true);
        }}
      />

      <DeleteRoadmapModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        roadmap={roadmap}
        onConfirmDelete={handleConfirmDeleteRoadmap}
      />

      <CodeViewerModal
        isOpen={isCodeModalOpen}
        onClose={() => setIsCodeModalOpen(false)}
      />
    </div>
  );
}
