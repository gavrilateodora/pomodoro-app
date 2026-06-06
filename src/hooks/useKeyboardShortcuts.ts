import { useEffect, useRef } from "react";
import type { Screen } from "@/types/focus";

type Options = {
  screen: Screen;
  onTimerTogglePause: () => void;
  onTimerInterrupt: () => void;
  onReviewConfirm: () => void;
};

function isTyping(target: EventTarget | null): boolean {
  if (!target) return false;
  const tag = (target as HTMLElement).tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}

export function useKeyboardShortcuts({
  screen,
  onTimerTogglePause,
  onTimerInterrupt,
  onReviewConfirm
}: Options): void {
  const handlers = useRef({ onTimerTogglePause, onTimerInterrupt, onReviewConfirm });

  useEffect(() => {
    handlers.current = { onTimerTogglePause, onTimerInterrupt, onReviewConfirm };
  });

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (isTyping(event.target)) return;

      if (screen === "timer") {
        if (event.key === " ") {
          event.preventDefault();
          handlers.current.onTimerTogglePause();
        } else if (event.key === "Escape") {
          event.preventDefault();
          handlers.current.onTimerInterrupt();
        }
      } else if (screen === "review" && event.key === "Enter") {
        event.preventDefault();
        handlers.current.onReviewConfirm();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [screen]);
}
