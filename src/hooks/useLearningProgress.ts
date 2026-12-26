import { useCallback, useEffect, useState } from 'react';
import type { CategorySlug } from '../data/taxonomy';
import {
  addStoredId,
  loadProgressState,
  recordMcqAttempt,
  resetMcqProgress,
  toggleStoredId,
  type LearningProgressState,
  type McqAttempt,
} from '../utils/storage';

const PROGRESS_EVENT = 'verilog-progress-updated';

function emitProgressUpdate(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PROGRESS_EVENT));
  }
}

export function useLearningProgress() {
  const [state, setState] = useState<LearningProgressState>(() => loadProgressState());

  useEffect(() => {
    const sync = () => setState(loadProgressState());
    window.addEventListener(PROGRESS_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(PROGRESS_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const toggleLesson = useCallback((lessonKey: string) => {
    const next = toggleStoredId('completedLessons', lessonKey);
    setState((prev) => ({ ...prev, completedLessons: next }));
    emitProgressUpdate();
  }, []);

  const toggleProject = useCallback((projectSlug: string) => {
    const next = toggleStoredId('completedProjects', projectSlug);
    setState((prev) => ({ ...prev, completedProjects: next }));
    emitProgressUpdate();
  }, []);

  const toggleNoteBookmark = useCallback((noteSlug: string) => {
    const next = toggleStoredId('bookmarkedNotes', noteSlug);
    setState((prev) => ({ ...prev, bookmarkedNotes: next }));
    emitProgressUpdate();
  }, []);

  const toggleInterviewMastered = useCallback((interviewId: string) => {
    const next = toggleStoredId('masteredInterviews', interviewId);
    setState((prev) => ({ ...prev, masteredInterviews: next }));
    emitProgressUpdate();
  }, []);

  const markBugSolved = useCallback((bugId: string) => {
    const next = addStoredId('solvedBugs', bugId);
    setState((prev) => ({ ...prev, solvedBugs: next }));
    emitProgressUpdate();
  }, []);

  const saveMcqAttempt = useCallback((mcqId: string, selectedIndex: number, correct: boolean, category: CategorySlug) => {
    const attempt: McqAttempt = {
      selectedIndex,
      correct,
      category,
      updatedAt: Date.now(),
    };
    const next = recordMcqAttempt(mcqId, attempt);
    setState((prev) => ({ ...prev, mcqAttempts: next }));
    emitProgressUpdate();
  }, []);

  const clearMcqs = useCallback(() => {
    const next = resetMcqProgress();
    setState((prev) => ({ ...prev, mcqAttempts: next }));
    emitProgressUpdate();
  }, []);

  return {
    ...state,
    toggleLesson,
    toggleProject,
    toggleNoteBookmark,
    toggleInterviewMastered,
    markBugSolved,
    saveMcqAttempt,
    clearMcqs,
  };
}
