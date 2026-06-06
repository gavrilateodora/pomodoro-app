"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSettings } from "@/hooks/useSettings";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  AlarmClock,
  ArrowRight,
  BarChart3,
  Brain,
  CheckCircle2,
  Clock3,
  Download,
  Flame,
  Home as HomeIcon,
  PenLine,
  Play,
  RotateCcw,
  Settings as SettingsIcon,
  Sparkles,
  TimerReset,
  X
} from "lucide-react";
import { BarList } from "@/components/BarList";
import { SettingsScreen } from "@/components/SettingsScreen";
import { HeatmapPopover } from "@/components/HeatmapPopover";
import { CategorySelect } from "@/components/CategorySelect";
import { PomodoroStepper } from "@/components/PomodoroStepper";
import { FocusTimer } from "@/components/FocusTimer";
import type { FocusTimerHandle } from "@/components/FocusTimer";
import { ThemeDropdown } from "@/components/ThemeDropdown";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { downloadSessionsAsCsv } from "@/lib/focus-export";
import { CategoryIcon } from "@/lib/category-icons";
import { getStatusLabel } from "@/lib/focus-utils";
import { useFocusSession } from "@/hooks/useFocusSession";
import { overlayBackdrop, overlayCard, screenMotion } from "@/lib/motion";
import type { Category, HeatmapDay, ReviewStatus } from "@/types/focus";

export default function Home() {
  const { settings, updateSetting } = useSettings();
  const session = useFocusSession(settings);
  const {
    ready,
    screen,
    setScreen,
    task,
    setTask,
    category,
    setCategory,
    estimatedPomodoros,
    setEstimatedPomodoros,
    activePlan,
    interruptions,
    reviewStatus,
    setReviewStatus,
    reviewNotes,
    setReviewNotes,
    sessions,
    todaysSessions,
    analytics,
    longBreakDue,
    smartBreakSuggested,
    breakMinutes,
    remainingForLongBreak,
    canStart,
    startPlan,
    resetFlow,
    logInterruption,
    finishForReview,
    saveReview,
    startNextPomodoro,
    pendingResume,
    resumeSession,
    discardResume,
    resumeSecondsLeft,
    sessionNotes,
    setSessionNotes,
  } = session;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [screen]);

  const [notesOpen, setNotesOpen] = useState(false);
  const [popoverState, setPopoverState] = useState<{ day: HeatmapDay; anchor: DOMRect } | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function scheduleClose() {
    closeTimerRef.current = setTimeout(() => setPopoverState(null), 150);
  }
  function cancelClose() {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
  }

  const timerRef = useRef<FocusTimerHandle>(null);
  const dailyGoal = settings.dailyGoal;
  const progress = Math.min(1, todaysSessions.length / dailyGoal);

  useKeyboardShortcuts({
    screen,
    onTimerTogglePause: () => timerRef.current?.togglePause(),
    onTimerInterrupt: () => timerRef.current?.handleInterruptKey(),
    onReviewConfirm: saveReview
  });

  const insightsTotals = useMemo(
    () => ({
      focusMinutes: sessions.reduce((sum, item) => sum + item.durationMinutes, 0),
      maxHourlyFocus: Math.max(...analytics.hourlyEntries.map(([, value]) => value), 1),
      totalInterruptions: analytics.interruptionEntries.reduce(
        (sum, [, value]) => sum + value,
        0
      )
    }),
    [analytics.hourlyEntries, analytics.interruptionEntries, sessions]
  );

  return (
    <main className="appShell">
      <div className="ambientLayer" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <nav className="topNav">
        <button className="brand" type="button" onClick={() => setScreen("dashboard")}>
          <span>FT</span>
          Focus Trace
        </button>
        <div className="navMeta">
          <button type="button" onClick={() => setScreen("dashboard")}>
            <HomeIcon size={16} />
            Dashboard
          </button>
          <button type="button" onClick={() => setScreen("insights")}>
            <BarChart3 size={16} />
            Insights
          </button>
          <button type="button" onClick={() => setScreen("settings")}>
            <SettingsIcon size={16} />
            Settings
          </button>
          <ThemeDropdown />
        </div>
      </nav>

      <AnimatePresence mode="popLayout" initial={false}>
        {screen === "dashboard" && (
          <motion.section key="dashboard" className="screen dashboardScreen" {...screenMotion}>
            <div className="heroPanel">
              <p className="eyebrow">
                <Sparkles size={17} />
                Context-aware focus
              </p>
              <h1>Track the work, the interruptions, and the pattern behind both.</h1>
              <p>
                Focus Trace is a Pomodoro app that starts with context and ends with
                real productivity data. No AI, no account, just your own working rhythm.
              </p>
              <button className="primaryButton heroButton" type="button" onClick={() => setScreen("pre-session")}>
                <Play size={18} />
                Start a focus block
              </button>
            </div>

            <div className="dashboardGrid">
              <article className="panel currentCard">
                <span className="cardLabel">Current session</span>
                {activePlan ? (
                  <>
                    <h2>{activePlan.task}</h2>
                    <p>
                      Pomodoro {activePlan.currentPomodoro} of {activePlan.estimatedPomodoros} ·{" "}
                      {activePlan.category}
                    </p>
                    <button className="ghostButton" type="button" onClick={() => setScreen("timer")}>
                      Resume session
                      <ArrowRight size={17} />
                    </button>
                  </>
                ) : (
                  <>
                    <h2>No active session</h2>
                    <p>Start by writing what you want to protect from context switching.</p>
                  </>
                )}
              </article>

              <article className="panel metricCard">
                <span>Daily goal</span>
                <div className="goalCount">
                  <strong>{ready ? todaysSessions.length : <span className="skeleton skeletonNumSm" />}</strong>
                  <em className="goalSep"> / </em>
                  <input
                    type="number"
                    className="goalInput"
                    value={dailyGoal}
                    min={1}
                    max={20}
                    onChange={(e) => updateSetting("dailyGoal", Math.min(20, Math.max(1, Number(e.target.value))))}
                    aria-label="Set daily session goal"
                    title="Click to edit daily goal"
                  />
                </div>
                <div className="goalBar">
                  <div className="goalBarFill" style={{ width: `${Math.round(progress * 100)}%` }} />
                </div>
                <small>
                  {ready
                    ? (todaysSessions.length >= dailyGoal ? "Goal reached!" : `${dailyGoal - todaysSessions.length} to go`)
                    : <span className="skeleton skeletonText" />}
                </small>
              </article>
              <article className="panel metricCard">
                <span>Total focus today</span>
                <strong>{ready ? <>{analytics.todayFocus}m</> : <span className="skeleton" />}</strong>
              </article>
              <article className="panel metricCard">
                <span>Most productive hour</span>
                <strong>
                  {ready
                    ? (analytics.mostProductiveHour ? `${analytics.mostProductiveHour[0]}:00` : "--")
                    : <span className="skeleton" />}
                </strong>
              </article>
              <article className="panel metricCard">
                <span>Clean streak</span>
                <strong>{ready ? analytics.cleanStreak : <span className="skeleton skeletonNumSm" />}</strong>
                <small>sessions without interruption today</small>
              </article>
            </div>
          </motion.section>
        )}

        {screen === "pre-session" && (
          <motion.section key="pre-session" className="screen compactScreen" {...screenMotion}>
            <article className="panel preSessionPanel">
              <p className="eyebrow">
                <AlarmClock size={17} />
                Pre-session
              </p>
              <h1>Set the context in under 10 seconds.</h1>
              <p className="mutedText">
                A Pomodoro only becomes useful data when the session is connected to
                a task, category, and estimate.
              </p>

              <label className="field">
                <span>What are you working on?</span>
                <input
                  value={task}
                  onChange={(event) => setTask(event.target.value)}
                  placeholder="Ex: Build the checkout empty state"
                />
              </label>

              <div className="formGrid">
                <label className="field">
                  <span>Category</span>
                  <CategorySelect value={category} onChange={setCategory} />
                </label>

                <label className="field">
                  <span>Estimated Pomodoros</span>
                  <PomodoroStepper
                    value={estimatedPomodoros}
                    min={1}
                    max={8}
                    onChange={setEstimatedPomodoros}
                  />
                </label>
              </div>

              <div className="controlRow">
                <button className="ghostButton" type="button" onClick={() => setScreen("dashboard")}>
                  Back
                </button>
                <button className="primaryButton" type="button" disabled={!canStart} onClick={startPlan}>
                  Start timer
                  <ArrowRight size={18} />
                </button>
              </div>
            </article>
          </motion.section>
        )}

        {screen === "timer" && activePlan && (
          <motion.div key="notes-ui" initial={false}>
            <button
              className="notesButton"
              type="button"
              aria-label="Quick notes"
              onClick={() => setNotesOpen((o) => !o)}
            >
              <PenLine size={18} />
              {sessionNotes.trim() && <span className="notesDot" />}
            </button>
            <AnimatePresence>
              {notesOpen && (
                <motion.div
                  key="notes-drawer"
                  className="notesDrawer panel"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 16 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                >
                  <div className="notesDrawerHeader">
                    <span>Session notes</span>
                    <button
                      className="notesCloseBtn"
                      type="button"
                      aria-label="Close notes"
                      onClick={() => setNotesOpen(false)}
                    >
                      <X size={16} />
                    </button>
                  </div>
                  <textarea
                    className="notesTextarea"
                    value={sessionNotes}
                    onChange={(e) => setSessionNotes(e.target.value)}
                    placeholder="Jot down anything — blockers, ideas, context…"
                    autoFocus
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {screen === "review" && activePlan && (
          <motion.section key="review" className="screen compactScreen" {...screenMotion}>
            <article className="panel reviewPanel">
              <p className="eyebrow">
                <CheckCircle2 size={17} />
                Post-session review
              </p>
              <h1>Did you complete what you planned?</h1>
              <span className="categoryBadge">
                <CategoryIcon category={activePlan.category} size={13} />
                {activePlan.category}
              </span>
              <p className="mutedText">Keep it quick. This should take less than 15 seconds.</p>

              <div className="reviewOptions">
                {(["completed", "partial", "not-completed"] as ReviewStatus[]).map((status) => (
                  <button
                    key={status}
                    className="reviewOption"
                    type="button"
                    data-active={reviewStatus === status}
                    onClick={() => setReviewStatus(status)}
                  >
                    {getStatusLabel(status)}
                  </button>
                ))}
              </div>

              {sessionNotes.trim() && (
                <div className="sessionNotesBlock">
                  <span>Notes from this session</span>
                  <p>{sessionNotes.trim()}</p>
                </div>
              )}

              <div className="estimateCard">
                <span>Estimate vs reality</span>
                <strong>
                  {activePlan.currentPomodoro} / {activePlan.estimatedPomodoros} Pomodoros used
                </strong>
                <small>
                  {activePlan.currentPomodoro === activePlan.estimatedPomodoros
                    ? "This estimate is currently on track."
                    : "Keep going and compare after the final Pomodoro."}
                </small>
              </div>

              <label className="field">
                <span>Optional notes</span>
                <textarea
                  value={reviewNotes}
                  onChange={(event) => setReviewNotes(event.target.value)}
                  placeholder="What helped, what blocked you, or what should happen next?"
                />
              </label>

              <div className="controlRow">
                <button className="ghostButton" type="button" onClick={resetFlow}>
                  <RotateCcw size={18} />
                  Don't save
                </button>
                <button className="primaryButton" type="button" onClick={saveReview}>
                  Save review
                  <ArrowRight size={18} />
                </button>
              </div>
            </article>
          </motion.section>
        )}

        {screen === "break" && activePlan && (
          <motion.section key="break" className="screen breakScreen" {...screenMotion}>
            <article className="panel breakPanel">
              <p className="eyebrow">
                <TimerReset size={17} />
                {longBreakDue ? "Long break" : smartBreakSuggested ? "Extended break" : "Short break"}
              </p>
              <div className="breathingCircle">
                <span />
              </div>
              <h1>Breathe before the next context.</h1>
              <p>
                Take {breakMinutes} minutes. Next up: Pomodoro{" "}
                {activePlan.currentPomodoro + 1} for <strong>{activePlan.task}</strong>.
              </p>
              <p className="mutedText">
                {smartBreakSuggested
                  ? "You've had 3 short breaks in a row — time for a longer rest."
                  : `${remainingForLongBreak} session${remainingForLongBreak === 1 ? "" : "s"} until the next long break.`}
              </p>

              <div className="controlRow">
                <button className="ghostButton" type="button" onClick={resetFlow}>
                  End task
                </button>
                <button className="primaryButton" type="button" onClick={startNextPomodoro}>
                  Start next Pomodoro
                </button>
              </div>
            </article>
          </motion.section>
        )}

        {screen === "settings" && (
          <motion.section key="settings" className="screen" {...screenMotion}>
            <SettingsScreen
              settings={settings}
              updateSetting={updateSetting}
              onBack={() => setScreen("dashboard")}
            />
          </motion.section>
        )}

        {screen === "insights" && (
          <motion.section key="insights" className="screen insightsScreen" {...screenMotion}>
            <div className="insightsHeader">
              <div>
                <p className="eyebrow">
                  <BarChart3 size={17} />
                  Statistics and insights
                </p>
                <h1>Your focus patterns, drawn from local data.</h1>
              </div>
              <div className="exportActions">
                <button
                  className="ghostButton"
                  type="button"
                  onClick={() => downloadSessionsAsCsv(sessions)}
                >
                  <Download size={17} />
                  CSV
                </button>
              </div>
            </div>

            <div className="insightGrid">
              <article className="panel chartPanel wide">
                <h2>Focus heatmap</h2>
                <div className="heatmap" data-loading={!ready}>
                  {analytics.heatmapDays.map((day, index) => (
                    <button
                      key={day.key}
                      type="button"
                      className="heatmapCell"
                      aria-label={`${day.label}: ${day.minutes} minutes`}
                      data-level={Math.min(4, Math.ceil(day.minutes / 25))}
                      data-active={popoverState?.day.key === day.key}
                      style={{ animationDelay: `${index * 12}ms` }}
                      onMouseEnter={(e) => {
                        cancelClose();
                        const rect = e.currentTarget.getBoundingClientRect();
                        setPopoverState({ day, anchor: rect });
                      }}
                      onMouseLeave={scheduleClose}
                    />
                  ))}
                </div>
                {ready && (
                  <div className="streakRow">
                    <span className="streakChip">
                      <Flame size={13} />
                      <strong>{analytics.currentStreak}</strong>
                      <span>day streak</span>
                    </span>
                    {analytics.longestStreak > 0 && (
                      <span className="streakChip streakChipMuted">
                        <span>Best</span>
                        <strong>{analytics.longestStreak}</strong>
                        <span>{analytics.longestStreak === 1 ? "day" : "days"}</span>
                      </span>
                    )}
                  </div>
                )}
              </article>

              <article className="panel chartPanel">
                <h2>Category distribution</h2>
                {ready ? (
                  <BarList
                    entries={analytics.categoryEntries.map(([label, value]) => [
                      String(label),
                      value,
                      <CategoryIcon key={label} category={label} size={13} />
                    ])}
                    total={Math.max(1, insightsTotals.focusMinutes)}
                  />
                ) : <div className="skeletonList"><div className="skeletonRow" /><div className="skeletonRow" /><div className="skeletonRow" /></div>}
              </article>

              <article className="panel chartPanel">
                <h2>Completion rate</h2>
                {ready ? (
                  <BarList
                    entries={analytics.reviewEntries.map(([status, value]) => [getStatusLabel(status), value])}
                    total={Math.max(1, sessions.length)}
                  />
                ) : <div className="skeletonList"><div className="skeletonRow" /><div className="skeletonRow" /><div className="skeletonRow" /></div>}
              </article>

              <article className="panel chartPanel">
                <h2>Productive hours</h2>
                {ready ? (
                  <BarList
                    entries={analytics.hourlyEntries.map(([hour, value]) => [`${hour}:00`, value])}
                    total={Math.max(1, insightsTotals.maxHourlyFocus)}
                  />
                ) : <div className="skeletonList"><div className="skeletonRow" /><div className="skeletonRow" /><div className="skeletonRow" /></div>}
              </article>

              <article className="panel chartPanel">
                <h2>Interruption sources</h2>
                {ready ? (
                  <BarList
                    entries={analytics.interruptionEntries.map(([label, value]) => [
                      String(label),
                      value
                    ])}
                    total={Math.max(1, insightsTotals.totalInterruptions)}
                  />
                ) : <div className="skeletonList"><div className="skeletonRow" /><div className="skeletonRow" /><div className="skeletonRow" /></div>}
              </article>

              <article className="panel chartPanel wide">
                <h2>Rhythm and estimation</h2>
                <div className="summaryCards">
                  <div>
                    <Activity size={20} />
                    <span>Clean streak today</span>
                    <strong>{ready ? analytics.cleanStreak : <span className="skeleton skeletonNumSm" />}</strong>
                  </div>
                  <div>
                    <Brain size={20} />
                    <span>Estimate accuracy</span>
                    <strong>{ready ? `${analytics.estimationAccuracy}%` : <span className="skeleton" />}</strong>
                  </div>
                  <div>
                    <Clock3 size={20} />
                    <span>Saved history</span>
                    <strong>{ready ? sessions.length : <span className="skeleton skeletonNumSm" />}</strong>
                  </div>
                </div>
              </article>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {activePlan && (
        <div style={screen !== "timer" ? { display: "none" } : undefined} aria-hidden={screen !== "timer"}>
          <FocusTimer
            ref={timerRef}
            key={`${activePlan.id}-${activePlan.currentPomodoro}`}
            activePlan={activePlan}
            focusSeconds={settings.focusDuration * 60}
            initialSecondsLeft={resumeSecondsLeft ?? undefined}
            interruptionCount={interruptions.length}
            onLogInterruption={logInterruption}
            onFinish={finishForReview}
          />
        </div>
      )}

      <AnimatePresence>
        {popoverState && (
          <HeatmapPopover
            day={popoverState.day}
            sessions={sessions.filter((s) => s.endedAt.slice(0, 10) === popoverState.day.key)}
            anchor={popoverState.anchor}
            onClose={() => setPopoverState(null)}
            onMouseEnter={cancelClose}
            onMouseLeave={scheduleClose}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {pendingResume && (
          <motion.div
            key="resume-overlay"
            className="resumeOverlay"
            {...overlayBackdrop}
          >
            <motion.article
              className="panel resumeCard"
              {...overlayCard}
            >
              <p className="eyebrow">
                <TimerReset size={17} />
                Unfinished session
              </p>
              <h2 className="resumeTask">{pendingResume.task}</h2>
              <p className="mutedText">
                Pomodoro {pendingResume.currentPomodoro} of {pendingResume.estimatedPomodoros} · {pendingResume.category}
              </p>
              <div className="controlRow">
                <button className="ghostButton" type="button" onClick={discardResume}>
                  Discard
                </button>
                <button className="primaryButton" type="button" onClick={resumeSession}>
                  Resume session
                  <ArrowRight size={18} />
                </button>
              </div>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

