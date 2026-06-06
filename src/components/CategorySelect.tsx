"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";
import { categories } from "@/lib/focus-config";
import { CategoryIcon } from "@/lib/category-icons";
import type { Category } from "@/types/focus";

type Props = {
  value: Category;
  onChange: (value: Category) => void;
};

export function CategorySelect({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [dropdownPos, setDropdownPos] = useState<{
    top?: number; bottom?: number; left: number; width: number;
  }>({ left: 0, width: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (!open) return;
    function handleMouseDown(e: MouseEvent) {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        dropdownRef.current?.contains(target)
      ) return;
      setOpen(false);
    }
    function handleScroll() { setOpen(false); }
    document.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("scroll", handleScroll, true);
    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [open]);

  const DROPDOWN_MAX_H = 240;
  const GAP = 4;

  const handleToggle = () => {
    if (!open && triggerRef.current) {
      const r = triggerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - r.bottom - GAP;
      if (spaceBelow < DROPDOWN_MAX_H) {
        // Flip above: anchor bottom edge of dropdown to just above the trigger
        setDropdownPos({
          bottom: window.innerHeight - r.top + GAP,
          left: r.left,
          width: r.width,
        });
      } else {
        setDropdownPos({ top: r.bottom + GAP, left: r.left, width: r.width });
      }
    }
    setOpen((v) => !v);
  };

  return (
    <div className="categorySelect">
      <button
        ref={triggerRef}
        type="button"
        className="categorySelectTrigger"
        onClick={handleToggle}
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <span className="categoryTriggerLabel">
          <CategoryIcon category={value} size={15} />
          {value}
        </span>
        <ChevronDown size={16} />
      </button>

      {mounted && createPortal(
        <AnimatePresence>
          {open && (
            <motion.div
              ref={dropdownRef}
              className="categoryDropdown"
              role="listbox"
              style={{
                position: "fixed",
                top: dropdownPos.top,
                bottom: dropdownPos.bottom,
                left: dropdownPos.left,
                width: dropdownPos.width,
              }}
              initial={{ opacity: 0, scale: 0.97, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: -4 }}
              transition={{ duration: 0.14, ease: "easeOut" }}
            >
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="option"
                  aria-selected={value === cat}
                  className="categoryOption"
                  data-active={value === cat}
                  onClick={() => {
                    onChange(cat);
                    setOpen(false);
                  }}
                >
                  <span className="categoryTriggerLabel">
                    <CategoryIcon category={cat} size={14} />
                    {cat}
                  </span>
                  {value === cat && <Check size={14} />}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
}
