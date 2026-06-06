"use client";

import { ChevronDown, ChevronUp } from "lucide-react";

type Props = {
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
};

export function PomodoroStepper({ value, min = 1, max = 8, onChange }: Props) {
  const decrement = () => { if (value > min) onChange(value - 1); };
  const increment = () => { if (value < max) onChange(value + 1); };

  return (
    <div className="pomodoroStepper">
      <span className="pomodoroStepperValue">{value}</span>
      <div className="pomodoroStepperArrows">
        <button
          type="button"
          className="pomodoroStepperBtn"
          onClick={increment}
          disabled={value >= max}
          aria-label="Increase pomodoros"
          tabIndex={-1}
        >
          <ChevronUp size={13} />
        </button>
        <button
          type="button"
          className="pomodoroStepperBtn"
          onClick={decrement}
          disabled={value <= min}
          aria-label="Decrease pomodoros"
          tabIndex={-1}
        >
          <ChevronDown size={13} />
        </button>
      </div>
    </div>
  );
}
