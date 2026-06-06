import type { FocusSession } from "@/types/focus";

function formatDate(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function getCsvValue(value: string | number) {
  return `"${String(value).replaceAll('"', '""')}"`;
}

function triggerDownload(url: string, filename: string) {
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function downloadSessionsAsJson(sessions: FocusSession[]) {
  const blob = new Blob([JSON.stringify(sessions, null, 2)], {
    type: "application/json"
  });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, "focus-trace-history.json");
}

export function downloadSessionsAsCsv(sessions: FocusSession[]) {
  const headers = [
    "Started",
    "Ended",
    "Task",
    "Category",
    "Estimated pomodoros",
    "Pomodoro number",
    "Duration in minutes",
    "Interruptions",
    "Interruption reason",
    "Review",
    "Notes"
  ];
  const rows = sessions.map((session) =>
    [
      formatDate(session.startedAt),
      formatDate(session.endedAt),
      session.task,
      session.category,
      session.estimatedPomodoros,
      session.pomodoroNumber,
      session.durationMinutes,
      session.interruptions.length,
      session.interruptions.map((interruption) => interruption.reason).join("; "),
      session.review.status,
      session.review.notes
    ]
      .map(getCsvValue)
      .join(",")
  );
  const blob = new Blob([[headers.join(","), ...rows].join("\n")], {
    type: "text/csv"
  });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, "focus-trace-history.csv");
}
