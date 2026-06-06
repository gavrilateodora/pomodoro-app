import type {
  Category,
  FocusAnalytics,
  FocusSession,
  InterruptionReason,
  ReviewStatus
} from "@/types/focus";

export function buildFocusAnalytics(
  sessions: FocusSession[],
  todaysSessions: FocusSession[]
): FocusAnalytics {
  const todayFocus = todaysSessions.reduce(
    (sum, session) => sum + session.durationMinutes,
    0
  );
  const hourlyFocus = new Map<number, number>();
  const categoryFocus = new Map<Category, number>();
  const interruptionMap = new Map<InterruptionReason, number>();
  const reviewMap = new Map<ReviewStatus, number>();
  const heatmapDays = Array.from({ length: 35 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (34 - index));
    const key = date.toISOString().slice(0, 10);
    const minutes = sessions
      .filter((session) => session.endedAt.slice(0, 10) === key)
      .reduce((sum, session) => sum + session.durationMinutes, 0);

    return {
      key,
      label: date.toLocaleDateString("en", { month: "short", day: "numeric" }),
      minutes
    };
  });

  sessions.forEach((session) => {
    const hour = new Date(session.startedAt).getHours();
    hourlyFocus.set(hour, (hourlyFocus.get(hour) ?? 0) + session.durationMinutes);
    categoryFocus.set(
      session.category,
      (categoryFocus.get(session.category) ?? 0) + session.durationMinutes
    );
    reviewMap.set(session.review.status, (reviewMap.get(session.review.status) ?? 0) + 1);
    session.interruptions.forEach((interruption) => {
      interruptionMap.set(
        interruption.reason,
        (interruptionMap.get(interruption.reason) ?? 0) + 1
      );
    });
  });

  const mostProductiveHour = [...hourlyFocus.entries()].sort((a, b) => b[1] - a[1])[0];
  const cleanStreak = todaysSessions.reduce(
    (streak, session) => (session.interruptions.length === 0 ? streak + 1 : 0),
    0
  );

  const activeDays = new Set(sessions.map((s) => s.endedAt.slice(0, 10)));
  const todayKey = new Date().toISOString().slice(0, 10);
  let currentStreak = 0;
  const startOffset = activeDays.has(todayKey) ? 0 : 1;
  for (let i = startOffset; i < 10000; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    if (activeDays.has(key)) {
      currentStreak++;
    } else {
      break;
    }
  }

  const sortedDays = [...activeDays].sort();
  let longestStreak = sortedDays.length > 0 ? 1 : 0;
  let run = sortedDays.length > 0 ? 1 : 0;
  for (let i = 1; i < sortedDays.length; i++) {
    const prev = new Date(`${sortedDays[i - 1]}T00:00:00`);
    const curr = new Date(`${sortedDays[i]}T00:00:00`);
    const diffDays = (curr.getTime() - prev.getTime()) / 86400000;
    if (diffDays === 1) {
      run++;
      if (run > longestStreak) longestStreak = run;
    } else {
      run = 1;
    }
  }

  const estimationMatches = sessions.filter(
    (session) =>
      session.review.status === "completed" &&
      session.pomodoroNumber === session.estimatedPomodoros
  ).length;

  return {
    todayFocus,
    mostProductiveHour,
    cleanStreak,
    currentStreak,
    longestStreak,
    estimationAccuracy: sessions.length
      ? Math.round((estimationMatches / sessions.length) * 100)
      : 0,
    categoryEntries: [...categoryFocus.entries()].sort((a, b) => b[1] - a[1]),
    interruptionEntries: [...interruptionMap.entries()].sort((a, b) => b[1] - a[1]),
    reviewEntries: [...reviewMap.entries()].sort((a, b) => b[1] - a[1]),
    hourlyEntries: [...hourlyFocus.entries()].sort((a, b) => a[0] - b[0]),
    heatmapDays
  };
}
