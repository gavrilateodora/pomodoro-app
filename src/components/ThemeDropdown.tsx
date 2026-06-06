"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Palette } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";
import type { Theme } from "@/hooks/useTheme";

const LABELS: Record<Theme, string> = {
  dark: "Dark",
  light: "Light",
  sepia: "Sepia"
};

export function ThemeDropdown() {
  const { theme, setTheme, themes } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleMouseDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleMouseDown);
    return () => document.removeEventListener("mousedown", handleMouseDown);
  }, [open]);

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button
        type="button"
        className="navMeta-btn"
        onClick={() => setOpen((v) => !v)}
        aria-label="Change theme"
        aria-expanded={open}
      >
        <Palette size={16} />
        {LABELS[theme]}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="themeDropdown"
            initial={{ opacity: 0, scale: 0.95, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -6 }}
            transition={{ duration: 0.14, ease: "easeOut" }}
          >
            {themes.map((t) => (
              <button
                key={t}
                type="button"
                className="themeOption"
                data-active={theme === t}
                onClick={() => {
                  setTheme(t);
                  setOpen(false);
                }}
              >
                {LABELS[t]}
                {theme === t && <Check size={14} />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
