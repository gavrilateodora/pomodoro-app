import type { ReviewStatus } from "@/types/focus";

export function createId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");

  return `${minutes}:${seconds}`;
}

export function isSameDay(date: Date, otherDate: Date) {
  return date.toDateString() === otherDate.toDateString();
}

export function getStatusLabel(status: ReviewStatus) {
  const labels: Record<ReviewStatus, string> = {
    completed: "Yes",
    partial: "Partially",
    "not-completed": "No"
  };

  return labels[status];
}
