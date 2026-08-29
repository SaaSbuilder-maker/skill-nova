import {
  doc,
  getDoc,
  setDoc,
  collection,
  getDocs,
  deleteDoc,
  query,
  orderBy,
} from 'firebase/firestore';
import { db } from './firebase';
import {
  UserProfile,
  Roadmap,
  UserCourseRecord,
  ProgressState,
  StudentConsistencyState,
} from '../types';

/**
 * Sync or create user profile in Firestore
 */
export async function syncUserProfile(user: {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}): Promise<UserProfile> {
  const userRef = doc(db, 'users', user.uid);
  const snap = await getDoc(userRef);

  if (snap.exists()) {
    const existing = snap.data() as UserProfile;
    return existing;
  }

  const newProfile: UserProfile = {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName || user.email?.split('@')[0] || 'Student',
    photoURL: user.photoURL,
    createdAt: new Date().toISOString(),
  };

  await setDoc(userRef, newProfile, { merge: true });
  return newProfile;
}

/**
 * Save / Update a course roadmap for the student
 */
export async function saveUserCourse(
  userId: string,
  roadmap: Roadmap,
  progress: ProgressState,
  courseId?: string
): Promise<string> {
  const generatedId =
    courseId ||
    roadmap.id ||
    `course_${Date.now()}_${roadmap.targetRole.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;

  const allLessons = roadmap.weeks.flatMap((w) => w.lessons);
  const totalLessons = allLessons.length;
  const completedCount = progress.completedLessonIds.length;

  const courseRecord: UserCourseRecord = {
    id: generatedId,
    title: roadmap.title,
    targetRole: roadmap.targetRole,
    timeline: roadmap.timeline,
    dailyTime: roadmap.dailyTime,
    language: roadmap.language,
    level: roadmap.level,
    totalWeeks: roadmap.totalWeeks,
    totalEstimatedHours: roadmap.totalEstimatedHours,
    createdAt: roadmap.createdAt || new Date().toISOString(),
    lastStudiedAt: new Date().toISOString(),
    completedLessonsCount: completedCount,
    totalLessonsCount: totalLessons,
    roadmapData: { ...roadmap, id: generatedId },
  };

  // Save to subcollection /users/{userId}/roadmaps/{courseId}
  const courseDocRef = doc(db, 'users', userId, 'roadmaps', generatedId);
  await setDoc(courseDocRef, courseRecord, { merge: true });

  // Save course progress state
  const progressDocRef = doc(db, 'users', userId, 'progress', generatedId);
  await setDoc(
    progressDocRef,
    {
      ...progress,
      lastUpdated: new Date().toISOString(),
    },
    { merge: true }
  );

  // Update user's active roadmap pointer
  const userRef = doc(db, 'users', userId);
  await setDoc(userRef, { activeRoadmapId: generatedId }, { merge: true });

  return generatedId;
}

/**
 * Fetch all enrolled courses for a student
 */
export async function getUserCourses(userId: string): Promise<UserCourseRecord[]> {
  try {
    const coursesRef = collection(db, 'users', userId, 'roadmaps');
    const q = query(coursesRef, orderBy('lastStudiedAt', 'desc'));
    const snapshot = await getDocs(q);

    const list: UserCourseRecord[] = [];
    snapshot.forEach((docSnap) => {
      list.push(docSnap.data() as UserCourseRecord);
    });
    return list;
  } catch {
    // Fallback without ordering if index is not ready
    const coursesRef = collection(db, 'users', userId, 'roadmaps');
    const snapshot = await getDocs(coursesRef);
    const list: UserCourseRecord[] = [];
    snapshot.forEach((docSnap) => {
      list.push(docSnap.data() as UserCourseRecord);
    });
    return list;
  }
}

/**
 * Fetch progress for a specific course
 */
export async function getCourseProgress(
  userId: string,
  courseId: string
): Promise<ProgressState | null> {
  const progressDocRef = doc(db, 'users', userId, 'progress', courseId);
  const snap = await getDoc(progressDocRef);
  if (snap.exists()) {
    return snap.data() as ProgressState;
  }
  return null;
}

/**
 * Delete a course from student's profile
 */
export async function deleteUserCourse(userId: string, courseId: string): Promise<void> {
  const courseDocRef = doc(db, 'users', userId, 'roadmaps', courseId);
  const progressDocRef = doc(db, 'users', userId, 'progress', courseId);

  await deleteDoc(courseDocRef);
  await deleteDoc(progressDocRef);
}

/**
 * Save student consistency & streak data
 */
export async function saveStudentConsistency(
  userId: string,
  consistency: StudentConsistencyState
): Promise<void> {
  const userRef = doc(db, 'users', userId);
  await setDoc(userRef, { consistency }, { merge: true });
}

/**
 * Load student consistency
 */
export async function getStudentConsistency(
  userId: string
): Promise<StudentConsistencyState | null> {
  const userRef = doc(db, 'users', userId);
  const snap = await getDoc(userRef);
  if (snap.exists() && snap.data()?.consistency) {
    return snap.data().consistency as StudentConsistencyState;
  }
  return null;
}
