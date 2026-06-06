"use client";

import { forwardRef, memo, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Flame, Pause, Play, Zap } from "lucide-react";
import type { CSSProperties } from "react";
import { interruptionReasons } from "@/lib/focus-config";
import { duration, ease } from "@/lib/motion";
import { formatTime } from "@/lib/focus-utils";
import type { ActivePlan, InterruptionReason } from "@/types/focus";

export type FocusTimerHandle = {
  togglePause: () => void;
  handleInterruptKey: () => void;
};

type FocusTimerProps = {
  activePlan: ActivePlan;
  focusSeconds: number;
  initialSecondsLeft?: number;
  interruptionCount: number;
  onLogInterruption: (entry: {
    reason: InterruptionReason;
    note: string;
    minute: number;
  }) => void;
  onFinish: (elapsedSeconds: number) => void;
};

const FocusTimerInner = forwardRef<FocusTimerHandle, FocusTimerProps>(function FocusTimerComponent({
  activePlan,
  focusSeconds,
  initialSecondsLeft,
  interruptionCount,
  onLogInterruption,
  onFinish
}: FocusTimerProps, ref) {
  const [secondsLeft, setSecondsLeft] = useState(initialSecondsLeft ?? focusSeconds);
  const [isPaused, setIsPaused] = useState(false);
  const [interruptPromptOpen, setInterruptPromptOpen] = useState(false);
  const [interruptionReason, setInterruptionReason] =
    useState<InterruptionReason>("Notification");
  const [interruptionNote, setInterruptionNote] = useState("");

  const elapsedSeconds = focusSeconds - secondsLeft;
  const progress = (elapsedSeconds / focusSeconds) * 100;

  useImperativeHandle(ref, () => ({
    togglePause: () => setIsPaused((v) => !v),
    handleInterruptKey: () => {
      if (interruptPromptOpen) {
        setInterruptPromptOpen(false);
      } else {
        setIsPaused(true);
        setInterruptPromptOpen(true);
      }
    }
  }), [interruptPromptOpen]);

  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    if (isPaused) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((current) => {
        if (current <= 1) {
          window.clearInterval(timer);
          onFinishRef.current(focusSeconds);
          return 0;
        }
        return current - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isPaused]);

  const handleLogInterruption = useCallback(() => {
    const note = interruptionNote.trim();
    onLogInterruption({
      reason: interruptionReason,
      note: note || "No extra detail",
      minute: Math.max(1, Math.ceil(elapsedSeconds / 60))
    });
    setInterruptionNote("");
    setInterruptPromptOpen(false);
  }, [elapsedSeconds, interruptionNote, interruptionReason, onLogInterruption]);

  const handleFinish = useCallback(() => {
    setIsPaused(true);
    onFinish(elapsedSeconds);
  }, [elapsedSeconds, onFinish]);

  return (
    <motion.section
      key="timer"
      className="screen timerScreen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: duration.base, ease: ease.out }}
    >
      <motion.div
        className="timerFocus"
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 1.02, opacity: 0 }}
        transition={{ duration: duration.slow, ease: ease.spring }}
      >
        <p className="eyebrow">
          <Flame size={17} />
          Pomodoro {activePlan.currentPomodoro}
        </p>
        <h1>{activePlan.task}</h1>
        <div
          className="timerRing large"
          style={{ "--progress": `${progress}%` } as CSSProperties}
        >
          <div>
            <span>{isPaused ? "Paused" : "Focus"}</span>
            <strong>{formatTime(secondsLeft)}</strong>
            <small>{interruptionCount} interruptions</small>
          </div>
        </div>

        <AnimatePresence>
          {interruptPromptOpen && (
            <motion.div
              className="interruptPrompt"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: ease.out }}
            >
              <h2>Why are you stopping?</h2>
              <div className="chipGroup">
                {interruptionReasons.map((reason) => (
                  <button
                    key={reason}
                    className="chip"
                    type="button"
                    data-active={interruptionReason === reason}
                    onClick={() => setInterruptionReason(reason)}
                  >
                    {reason}
                  </button>
                ))}
              </div>
              <label className="field">
                <span>Optional detail</span>
                <input
                  value={interruptionNote}
                  onChange={(event) => setInterruptionNote(event.target.value)}
                  placeholder="Ex: Slack thread about another ticket"
                />
              </label>
              <div className="controlRow">
                <button
                  className="ghostButton"
                  type="button"
                  onClick={() => setInterruptPromptOpen(false)}
                >
                  Cancel
                </button>
                <button className="warningButton" type="button" onClick={handleLogInterruption}>
                  Save interruption
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="timerControls">
          <button
            className="ghostButton"
            type="button"
            onClick={() => setIsPaused((v) => !v)}
          >
            {isPaused ? <Play size={18} /> : <Pause size={18} />}
            {isPaused ? "Resume" : "Pause"}
          </button>
          <button
            className="warningButton"
            type="button"
            onClick={() => {
              setIsPaused(true);
              setInterruptPromptOpen(true);
            }}
          >
            <Zap size={18} />
            I was interrupted
          </button>
          <button className="primaryButton" type="button" onClick={handleFinish}>
            Finish Pomodoro
          </button>
        </div>
      </motion.div>
    </motion.section>
  );
});

export const FocusTimer = memo(FocusTimerInner);
