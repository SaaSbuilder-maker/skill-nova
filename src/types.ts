export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  targetCareer?: string;
  level?: string;
  createdAt?: string;
  activeRoadmapId?: string;
}

export interface UserCourseRecord {
  id: string;
  title: string;
  targetRole: string;
  timeline: string;
  dailyTime: string;
  language: string;
  level: string;
  totalWeeks: number;
  totalEstimatedHours: number;
  createdAt: string;
  lastStudiedAt: string;
  completedLessonsCount: number;
  totalLessonsCount: number;
  roadmapData: Roadmap;
}

export interface StudyPreferences {
  targetRole: string;
  timeline: string;
  dailyTime: string;
  language: string;
  currentLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  focusAreas?: string;
  alreadyKnownTopics?: string;
  customGoalOrDeadline?: string;
}

export interface Lesson {
  id: string;
  lessonNumber: number;
  title: string;
  description: string;
  search_keyword: string;
  estimatedMinutes: number;
  keyConcepts: string[];
  practiceTask?: string;
}

export interface Week {
  weekNumber: number;
  title: string;
  objective: string;
  lessons: Lesson[];
}

export interface Roadmap {
  id?: string;
  title: string;
  targetRole: string;
  timeline: string;
  dailyTime: string;
  language: string;
  level: string;
  summary: string;
  totalWeeks: number;
  totalEstimatedHours: number;
  weeks: Week[];
  createdAt?: string;
}

export interface ProgressState {
  completedLessonIds: string[];
  notes: Record<string, string>;
  activeLessonId?: string;
  lastUpdated?: string;
}

export interface YouTubeVideoItem {
  videoId: string;
  title: string;
  description: string;
  channelTitle: string;
  publishTime?: string;
  thumbnail?: string;
}

export interface YouTubeSearchResult {
  hasApiKey: boolean;
  query: string;
  videoDuration: string;
  primaryVideoId?: string | null;
  items?: YouTubeVideoItem[];
  fallbackUrl?: string;
  directEmbedQuery?: string;
}

export interface DailyStudyLog {
  date: string; // YYYY-MM-DD
  minutesSpent: number;
  completedLessonCount: number;
}

export interface StudentConsistencyState {
  currentStreak: number;
  longestStreak: number;
  lastStudyDate?: string;
  studyLogs: Record<string, DailyStudyLog>;
  dailyGoalMinutes: number;
  startedAt?: string;
}

export type ResourceCategory = 'video' | 'documentation' | 'course' | 'interactive';

export interface ResourceCategoryItem {
  id: ResourceCategory;
  label: string;
}

export interface StudyResourceItem {
  id: string;
  title: string;
  url: string;
  platform: string;
  type: 'documentation' | 'course' | 'interactive' | 'cheatsheet' | 'article';
  description: string;
  freeOrPaid: 'Free' | 'Paid' | 'Freemium' | 'Audit Free';
  difficulty?: 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';
  badge?: string;
  rating?: string;
  estimatedTime?: string;
}

export interface TopicResourcesResult {
  topic: string;
  summary?: string;
  documentation: StudyResourceItem[];
  courses: StudyResourceItem[];
  interactiveLabs: StudyResourceItem[];
  groundingSources?: Array<{ title: string; url: string }>;
  isLiveGrounded?: boolean;
}
