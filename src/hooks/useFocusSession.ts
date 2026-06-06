import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { buildFocusAnalytics } from "@/lib/focus-analytics";
import {
  STORAGE_KEY
} from "@/lib/focus-config";
import { readStoredSessions } from "@/lib/focus-storage";
import { createId, isSameDay } from "@/lib/focus-utils";
import type {
  ActivePlan,
  Category,
  FocusSession,
  Interruption,
  ReviewStatus,
  Screen,
  Settings
} from "@/types/focus";

const ACTIVE_SESSION_KEY = "focus-trace:activeSession";
const RESUME_STALE_MS = 2 * 60 * 60 * 1000; // 2 hours

type SavedActiveSession = {
  plan: ActivePlan;
  interruptions: Interruption[];
  savedAt: string;
};

function readStoredActiveSession(): SavedActiveSession | null {
  try {
    const stored = window.localStorage.getItem(ACTIVE_SESSION_KEY);
    if (!stored) return null;
    const v = JSON.parse(stored) as Record<string, unknown>;
    const plan = v.plan as Record<string, unknown>;
    if (
      typeof plan?.id !== "string" ||
      typeof plan?.task !== "string" ||
      typeof plan?.startedAt !== "string" ||
      typeof plan?.currentPomodoro !== "number" ||
      typeof v.savedAt !== "string"
    ) return null;
    return {
      plan: v.plan as ActivePlan,
      interruptions: Array.isArray(v.interruptions) ? (v.interruptions as Interruption[]) : [],
      savedAt: v.savedAt as string,
    };
  } catch {
    return null;
  }
}

export function useFocusSession(settings: Settings) {
  const storageReady = useRef(false);
  const [ready, setReady] = useState(false);
  const [screen, setScreen] = useState<Screen>("dashboard");
  const [task, setTask] = useState("");
  const [category, setCategory] = useState<Category>("Work");
  const [estimatedPomodoros, setEstimatedPomodoros] = useState(1);
  const [activePlan, setActivePlan] = useState<ActivePlan | null>(null);
  const [elapsedForSession, setElapsedForSession] = useState(0);
  const [interruptions, setInterruptions] = useState<Interruption[]>([]);
  const [reviewStatus, setReviewStatus] = useState<ReviewStatus>("completed");
  const [reviewNotes, setReviewNotes] = useState("");
  const [sessions, setSessions] = useState<FocusSession[]>([]);
  const [savedResume, setSavedResume] = useState<SavedActiveSession | null>(null);
  const [consecutiveShortBreaks, setConsecutiveShortBreaks] = useState(0);
  const [sessionNotes, setSessionNotes] = useState("");
  const [resumeSecondsLeft, setResumeSecondsLeft] = useState<number | null>(null);

  const todaysSessions = useMemo(() => {
    const today = new Date();
    return sessions.filter((session) => isSameDay(new Date(session.endedAt), today));
  }, [sessions]);

  const analytics = useMemo(
    () => buildFocusAnalytics(sessions, todaysSessions),
    [sessions, todaysSessions]
  );

  const { sessionsUntilLongBreak, shortBreakDuration, longBreakDuration } = settings;
  const longBreakDue = activePlan ? activePlan.currentPomodoro % sessionsUntilLongBreak === 0 : false;
  const smartBreakSuggested = !longBreakDue && consecutiveShortBreaks >= 3;
  const smartBreakMinutes = Math.round((shortBreakDuration + longBreakDuration) / 2);
  const breakMinutes = longBreakDue ? longBreakDuration : smartBreakSuggested ? smartBreakMinutes : shortBreakDuration;
  const remainingForLongBreak = activePlan
    ? sessionsUntilLongBreak - ((activePlan.currentPomodoro - 1) % sessionsUntilLongBreak)
    : sessionsUntilLongBreak;
  const canStart = task.trim().length > 2;

  useEffect(() => {
    const loader = window.setTimeout(() => {
      storageReady.current = true;
      setSessions(readStoredSessions());
      setReady(true);

      const saved = readStoredActiveSession();
      if (saved) {
        const elapsed = Date.now() - new Date(saved.savedAt).getTime();
        if (elapsed < RESUME_STALE_MS) {
          setSavedResume(saved);
        } else {
          window.localStorage.removeItem(ACTIVE_SESSION_KEY);
        }
      }
    }, 0);

    return () => window.clearTimeout(loader);
  }, []);

  useEffect(() => {
    if (!storageReady.current || !activePlan || screen !== "timer") return;
    window.localStorage.setItem(
      ACTIVE_SESSION_KEY,
      JSON.stringify({ plan: activePlan, interruptions, savedAt: new Date().toISOString() })
    );
  }, [activePlan, interruptions, screen]);

  useEffect(() => {
    if (!storageReady.current) {
      return;
    }

    const saveTimer = window.setTimeout(() => {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    }, 400);

    return () => window.clearTimeout(saveTimer);
  }, [sessions]);

  const startPlan = useCallback(() => {
    if (task.trim().length <= 2) {
      return;
    }

    const plan: ActivePlan = {
      id: createId(),
      task: task.trim(),
      category,
      estimatedPomodoros,
      currentPomodoro: activePlan?.currentPomodoro ?? 1,
      startedAt: activePlan?.startedAt ?? new Date().toISOString()
    };

    setActivePlan(plan);
    setElapsedForSession(0);
    setInterruptions([]);
    setResumeSecondsLeft(null);
    setScreen("timer");
  }, [activePlan, category, estimatedPomodoros, task]);

  const resetFlow = useCallback(() => {
    window.localStorage.removeItem(ACTIVE_SESSION_KEY);
    setScreen("dashboard");
    setTask("");
    setCategory("Work");
    setEstimatedPomodoros(1);
    setActivePlan(null);
    setElapsedForSession(0);
    setInterruptions([]);
    setReviewStatus("completed");
    setReviewNotes("");
    setConsecutiveShortBreaks(0);
    setSessionNotes("");
    setResumeSecondsLeft(null);
  }, []);

  const logInterruption = useCallback(
    (entry: Omit<Interruption, "id" | "createdAt">) => {
      setInterruptions((current) => [
        ...current,
        {
          id: createId(),
          createdAt: new Date().toISOString(),
          ...entry
        }
      ]);
    },
    []
  );

  const finishForReview = useCallback((elapsedSeconds: number) => {
    window.localStorage.removeItem(ACTIVE_SESSION_KEY);
    setElapsedForSession(elapsedSeconds);
    setScreen("review");
  }, []);

  const resumeSession = useCallback(() => {
    if (!savedResume) return;
    const focusSecs = settings.focusDuration * 60;
    const elapsedSecs = Math.floor((Date.now() - new Date(savedResume.plan.startedAt).getTime()) / 1000);
    const remaining = focusSecs - elapsedSecs;
    window.localStorage.removeItem(ACTIVE_SESSION_KEY);
    setSavedResume(null);
    if (remaining <= 0) {
      // Pomodoro finished while away — go straight to review
      setActivePlan(savedResume.plan);
      setTask(savedResume.plan.task);
      setCategory(savedResume.plan.category);
      setEstimatedPomodoros(savedResume.plan.estimatedPomodoros);
      setInterruptions(savedResume.interruptions);
      setElapsedForSession(focusSecs);
      setScreen("review");
    } else {
      setActivePlan(savedResume.plan);
      setTask(savedResume.plan.task);
      setCategory(savedResume.plan.category);
      setEstimatedPomodoros(savedResume.plan.estimatedPomodoros);
      setInterruptions(savedResume.interruptions);
      setResumeSecondsLeft(remaining);
      setScreen("timer");
    }
  }, [savedResume, settings.focusDuration]);

  const discardResume = useCallback(() => {
    window.localStorage.removeItem(ACTIVE_SESSION_KEY);
    setSavedResume(null);
  }, []);

  const saveReview = useCallback(() => {
    if (!activePlan) {
      return;
    }

    const session: FocusSession = {
      id: createId(),
      planId: activePlan.id,
      task: activePlan.task,
      category: activePlan.category,
      estimatedPomodoros: activePlan.estimatedPomodoros,
      pomodoroNumber: activePlan.currentPomodoro,
      startedAt: activePlan.startedAt,
      endedAt: new Date().toISOString(),
      durationMinutes: Math.max(1, Math.ceil(elapsedForSession / 60)),
      interruptions,
      sessionNotes: sessionNotes.trim() || undefined,
      review: {
        status: reviewStatus,
        notes: reviewNotes.trim()
      }
    };

    setSessions((current) => [session, ...current]);
    setReviewNotes("");
    setReviewStatus("completed");
    setScreen("break");
  }, [activePlan, elapsedForSession, interruptions, reviewNotes, reviewStatus, sessionNotes]);

  const startNextPomodoro = useCallback(() => {
    if (!activePlan) {
      return;
    }

    const wasLongBreak = activePlan.currentPomodoro % sessionsUntilLongBreak === 0;
    const wasSmartBreak = !wasLongBreak && consecutiveShortBreaks >= 3;
    if (wasLongBreak || wasSmartBreak) {
      setConsecutiveShortBreaks(0);
    } else {
      setConsecutiveShortBreaks((c) => c + 1);
    }

    const nextPlan: ActivePlan = {
      ...activePlan,
      currentPomodoro: activePlan.currentPomodoro + 1,
      startedAt: new Date().toISOString()
    };

    setActivePlan(nextPlan);
    setTask(nextPlan.task);
    setCategory(nextPlan.category);
    setEstimatedPomodoros(nextPlan.estimatedPomodoros);
    setElapsedForSession(0);
    setInterruptions([]);
    setResumeSecondsLeft(null);
    setScreen("timer");
  }, [activePlan, consecutiveShortBreaks, sessionsUntilLongBreak]);

  return {
    ready,
    screen,
    setScreen,
    task,
    setTask,
    category,
    setCategory,
    estimatedPomodoros,
    setEstimatedPomodoros,
    activePlan,
    interruptions,
    reviewStatus,
    setReviewStatus,
    reviewNotes,
    setReviewNotes,
    sessions,
    todaysSessions,
    analytics,
    longBreakDue,
    smartBreakSuggested,
    breakMinutes,
    remainingForLongBreak,
    canStart,
    elapsedForSession,
    startPlan,
    resetFlow,
    logInterruption,
    finishForReview,
    saveReview,
    startNextPomodoro,
    pendingResume: savedResume?.plan ?? null,
    resumeSession,
    discardResume,
    resumeSecondsLeft,
    sessionNotes,
    setSessionNotes,
  };
}

export type FocusSessionController = ReturnType<typeof useFocusSession>;
