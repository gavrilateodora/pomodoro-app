import { useCallback, useEffect, useRef, useState } from "react";

export function useDistractionGuard({ active }: { active: boolean }) {
  const hiddenAt = useRef<number | null>(null);
  const [awaySeconds, setAwaySeconds] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        hiddenAt.current = Date.now();
      } else {
        if (active && hiddenAt.current !== null) {
          const elapsed = Math.round((Date.now() - hiddenAt.current) / 1000);
          if (elapsed > 10) {
            setAwaySeconds(elapsed);
            setVisible(true);
          }
        }
        hiddenAt.current = null;
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, [active]);

  // Capture-phase listener so Escape dismisses this before other handlers see it
  useEffect(() => {
    if (!visible) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setVisible(false);
      }
    };
    window.addEventListener("keydown", handler, true);
    return () => window.removeEventListener("keydown", handler, true);
  }, [visible]);

  const dismiss = useCallback(() => setVisible(false), []);

  return { awaySeconds, visible, dismiss };
}
