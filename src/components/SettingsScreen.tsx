"use client";

import { useCallback, useState } from "react";
import { ArrowLeft, Settings as SettingsIcon } from "lucide-react";
import type { Settings } from "@/types/focus";

type Props = {
  settings: Settings;
  updateSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  onBack: () => void;
};

type Preset = {
  label: string;
  sub: string;
  focusDuration: number;
  shortBreakDuration: number;
  longBreakDuration: number;
  sessionsUntilLongBreak: number;
};

const PRESETS: Preset[] = [
  { label: "Classic", sub: "25/5/20", focusDuration: 25, shortBreakDuration: 5, longBreakDuration: 20, sessionsUntilLongBreak: 4 },
  { label: "Deep Work", sub: "50/10/30", focusDuration: 50, shortBreakDuration: 10, longBreakDuration: 30, sessionsUntilLongBreak: 4 },
  { label: "Sprint", sub: "15/3/15", focusDuration: 15, shortBreakDuration: 3, longBreakDuration: 15, sessionsUntilLongBreak: 6 },
];

function matchesPreset(s: Settings, p: Preset): boolean {
  return (
    s.focusDuration === p.focusDuration &&
    s.shortBreakDuration === p.shortBreakDuration &&
    s.longBreakDuration === p.longBreakDuration &&
    s.sessionsUntilLongBreak === p.sessionsUntilLongBreak
  );
}

export function SettingsScreen({ settings, updateSetting, onBack }: Props) {
  const [draft, setDraft] = useState<Settings>(() => ({ ...settings }));
  const [savedKey, setSavedKey] = useState(0);

  const isDirty = (Object.keys(draft) as Array<keyof Settings>).some(
    (k) => draft[k] !== settings[k]
  );

  const updateDraft = useCallback(<K extends keyof Settings>(key: K, value: Settings[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
  }, []);

  const applyPreset = useCallback((preset: Preset) => {
    setDraft((d) => ({
      ...d,
      focusDuration: preset.focusDuration,
      shortBreakDuration: preset.shortBreakDuration,
      longBreakDuration: preset.longBreakDuration,
      sessionsUntilLongBreak: preset.sessionsUntilLongBreak,
    }));
  }, []);

  const handleSave = useCallback(() => {
    (Object.keys(draft) as Array<keyof Settings>).forEach((k) => {
      updateSetting(k, draft[k] as Settings[typeof k]);
    });
    setSavedKey((n) => n + 1);
  }, [draft, updateSetting]);

  return (
    <div className="settingsPage">
      <div className="settingsPageHeader">
        <div>
          <p className="eyebrow"><SettingsIcon size={17} /> Settings</p>
          <h1>Settings</h1>
        </div>
        <div className="settingsPageActions">
          {savedKey > 0 && <span key={savedKey} className="savedFlash">Saved</span>}
          <button
            className="primaryButton"
            type="button"
            onClick={handleSave}
            disabled={!isDirty}
          >
            Save
          </button>
          <button className="ghostButton" type="button" onClick={onBack}>
            <ArrowLeft size={16} />
            Back
          </button>
        </div>
      </div>

      <section className="panel settingsSection">
        <h2 className="settingsSectionTitle">Timer durations</h2>

        <SliderRow
          label="Focus duration"
          value={draft.focusDuration}
          min={5} max={90} unit="min"
          minLabel="5 min" maxLabel="90 min"
          onChange={v => updateDraft("focusDuration", v)}
        />
        <SliderRow
          label="Short break"
          value={draft.shortBreakDuration}
          min={1} max={30} unit="min"
          minLabel="1 min" maxLabel="30 min"
          onChange={v => updateDraft("shortBreakDuration", v)}
        />
        <SliderRow
          label="Long break"
          value={draft.longBreakDuration}
          min={draft.shortBreakDuration} max={60} unit="min"
          minLabel={`${draft.shortBreakDuration} min`} maxLabel="60 min"
          onChange={v => updateDraft("longBreakDuration", v)}
        />
        <SliderRow
          label="Long break every"
          value={draft.sessionsUntilLongBreak}
          min={2} max={8} unit="sessions"
          minLabel="2" maxLabel="8"
          onChange={v => updateDraft("sessionsUntilLongBreak", v)}
        />

        <div className="presetsRow">
          <span className="presetsLabel">Presets</span>
          {PRESETS.map(preset => (
            <button
              key={preset.label}
              type="button"
              className="presetChip"
              data-active={matchesPreset(draft, preset)}
              onClick={() => applyPreset(preset)}
            >
              {preset.label}
              <span>{preset.sub}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

type SliderRowProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  minLabel: string;
  maxLabel: string;
  onChange: (v: number) => void;
};

function SliderRow({ label, value, min, max, unit, minLabel, maxLabel, onChange }: SliderRowProps) {
  return (
    <div className="sliderRow">
      <div className="sliderLabel">
        <span>{label}</span>
        <strong>{value} {unit}</strong>
      </div>
      <input
        type="range"
        className="sliderInput"
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        aria-label={label}
        aria-valuetext={`${value} ${unit}`}
      />
      <div className="sliderTicks">
        <span>{minLabel}</span>
        <span>{maxLabel}</span>
      </div>
    </div>
  );
}
