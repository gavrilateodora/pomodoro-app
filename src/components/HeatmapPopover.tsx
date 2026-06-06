"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { CategoryIcon } from "@/lib/category-icons";
import { getStatusLabel } from "@/lib/focus-utils";
import type { FocusSession, HeatmapDay } from "@/types/focus";

type Props = {
  day: HeatmapDay;
  sessions: FocusSession[];
  anchor: DOMRect;
  onClose: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
};

const POPOVER_WIDTH = 268;
const GAP = 8;

export function HeatmapPopover({ day, sessions, anchor, onClose, onMouseEnter, onMouseLeave }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const left = Math.min(
    Math.max(8, anchor.left),
    window.innerWidth - POPOVER_WIDTH - 8
  );
  const openAbove = window.innerHeight - anchor.bottom - GAP < 220;

  const posStyle: React.CSSProperties = {
    position: "fixed",
    width: POPOVER_WIDTH,
    left,
    ...(openAbove
      ? { bottom: window.innerHeight - anchor.top + GAP }
      : { top: anchor.bottom + GAP }),
  };

  const date = new Date(`${day.key}T00:00:00`);
  const fullDate = date.toLocaleDateString("en", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return createPortal(
    <motion.div
      ref={ref}
      className="heatmapPopover"
      style={posStyle}
      initial={{ opacity: 0, y: openAbove ? 6 : -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: openAbove ? 6 : -6 }}
      transition={{ duration: 0.16, ease: "easeOut" }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="heatmapPopoverHeader">
        <strong>{fullDate}</strong>
        <span>{day.minutes > 0 ? `${day.minutes}m` : "No focus"}</span>
      </div>
      {sessions.length === 0 ? (
        <p className="heatmapPopoverEmpty">No sessions recorded this day.</p>
      ) : (
        <ul className="heatmapPopoverList">
          {sessions.map((session) => (
            <li key={session.id} className="heatmapPopoverSession">
              <span className="heatmapPopoverTask">
                <CategoryIcon category={session.category} size={13} />
                {session.task}
              </span>
              <span className="heatmapPopoverMeta">
                {session.category} · {session.durationMinutes}m · {getStatusLabel(session.review.status)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </motion.div>,
    document.body
  );
}
