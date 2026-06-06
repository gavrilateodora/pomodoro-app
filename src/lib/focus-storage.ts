import { categories, interruptionReasons, STORAGE_KEY } from "@/lib/focus-config";
import type {
  Category,
  FocusSession,
  Interruption,
  InterruptionReason,
  ReviewStatus,
  StoredSession
} from "@/types/focus";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isCategory(value: unknown): value is Category {
  return categories.includes(value as Category);
}

function isInterruptionReason(value: unknown): value is InterruptionReason {
  return interruptionReasons.includes(value as InterruptionReason);
}

function isReviewStatus(value: unknown): value is ReviewStatus {
  return value === "completed" || value === "partial" || value === "not-completed";
}

function normalizeInterruption(value: unknown, index: number): Interruption | null {
  if (!isRecord(value)) {
    return null;
  }

  const reasonCandidate = value.reason ?? value.type;
  const createdAt =
    typeof value.createdAt === "string" ? value.createdAt : new Date().toISOString();

  return {
    id: typeof value.id === "string" ? value.id : `migrated-interruption-${index}`,
    reason: isInterruptionReason(reasonCandidate) ? reasonCandidate : "Other",
    note: typeof value.note === "string" ? value.note : "Migrated interruption",
    minute: typeof value.minute === "number" ? value.minute : 1,
    createdAt
  };
}

function normalizeStoredSession(value: unknown, index: number): FocusSession | null {
  if (!isRecord(value)) {
    return null;
  }

  const session = value as StoredSession;
  const endedAt =
    typeof session.endedAt === "string"
      ? session.endedAt
      : typeof session.completedAt === "string"
        ? session.completedAt
        : null;

  if (!endedAt) {
    return null;
  }

  const reviewStatus = isReviewStatus(session.review?.status)
    ? session.review.status
    : session.tasks?.some((task) => task.done)
      ? "completed"
      : "partial";

  return {
    id: typeof session.id === "string" ? session.id : `migrated-session-${index}`,
    planId: typeof session.planId === "string" ? session.planId : `migrated-plan-${index}`,
    task:
      typeof session.task === "string"
        ? session.task
        : typeof session.context === "string"
          ? session.context
          : "Migrated focus session",
    category: isCategory(session.category) ? session.category : "Other",
    estimatedPomodoros:
      typeof session.estimatedPomodoros === "number" ? session.estimatedPomodoros : 1,
    pomodoroNumber: typeof session.pomodoroNumber === "number" ? session.pomodoroNumber : 1,
    startedAt: typeof session.startedAt === "string" ? session.startedAt : endedAt,
    endedAt,
    durationMinutes:
      typeof session.durationMinutes === "number"
        ? session.durationMinutes
        : typeof session.duration === "number"
          ? session.duration
          : 25,
    interruptions: Array.isArray(session.interruptions)
      ? session.interruptions
          .map((interruption, interruptionIndex) =>
            normalizeInterruption(interruption, interruptionIndex)
          )
          .filter((interruption): interruption is Interruption => interruption !== null)
      : [],
    review: {
      status: reviewStatus,
      notes: typeof session.review?.notes === "string" ? session.review.notes : ""
    }
  };
}

export function readStoredSessions() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = stored ? JSON.parse(stored) : [];

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .map((session, index) => normalizeStoredSession(session, index))
      .filter((session): session is FocusSession => session !== null);
  } catch {
    return [];
  }
}
