import type { Category, InterruptionReason } from "@/types/focus";

export const STORAGE_KEY = "focus-trace:sessions";
export const FOCUS_SECONDS = 25 * 60;
export const SHORT_BREAK_MINUTES = 5;
export const LONG_BREAK_MINUTES = 20;

export const categories: Category[] = ["Work", "Study", "Personal Project", "Other"];

export const interruptionReasons: InterruptionReason[] = [
  "Notification",
  "Coworker",
  "Distraction",
  "Urgent task",
  "Other"
];
