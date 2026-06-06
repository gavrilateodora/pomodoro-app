export type Screen = "dashboard" | "pre-session" | "timer" | "review" | "break" | "insights" | "settings";

export type Category = "Work" | "Study" | "Personal Project" | "Other";

export type InterruptionReason =
  | "Notification"
  | "Coworker"
  | "Distraction"
  | "Urgent task"
  | "Other";

export type ReviewStatus = "completed" | "partial" | "not-completed";

export type Interruption = {
  id: string;
  reason: InterruptionReason;
  note: string;
  minute: number;
  createdAt: string;
};

export type ActivePlan = {
  id: string;
  task: string;
  category: Category;
  estimatedPomodoros: number;
  currentPomodoro: number;
  startedAt: string;
};

export type FocusSession = {
  id: string;
  planId: string;
  task: string;
  category: Category;
  estimatedPomodoros: number;
  pomodoroNumber: number;
  startedAt: string;
  endedAt: string;
  durationMinutes: number;
  interruptions: Interruption[];
  sessionNotes?: string;
  review: {
    status: ReviewStatus;
    notes: string;
  };
};

export type StoredSession = Partial<FocusSession> & {
  completedAt?: string;
  context?: string;
  duration?: number;
  tasks?: Array<{ done?: boolean }>;
  topic?: string;
};

export type HeatmapDay = {
  key: string;
  label: string;
  minutes: number;
};

export type Settings = {
  focusDuration: number;
  shortBreakDuration: number;
  longBreakDuration: number;
  sessionsUntilLongBreak: number;
  autoStartBreak: boolean;
  autoStartFocus: boolean;
  dailyGoal: number;
};

export type FocusAnalytics = {
  todayFocus: number;
  mostProductiveHour?: [number, number];
  cleanStreak: number;
  currentStreak: number;
  longestStreak: number;
  estimationAccuracy: number;
  categoryEntries: Array<[Category, number]>;
  interruptionEntries: Array<[InterruptionReason, number]>;
  reviewEntries: Array<[ReviewStatus, number]>;
  hourlyEntries: Array<[number, number]>;
  heatmapDays: HeatmapDay[];
};
