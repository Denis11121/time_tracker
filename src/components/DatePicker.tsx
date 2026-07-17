"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { en } from "@/lib/en";

type Props = {
  value: string;
  onChange: (value: string) => void;
  id?: string;
  placeholder?: string;
  size?: "sm" | "md";
  align?: "left" | "right";
};

const DAYS = en.datePicker.days;
const MONTHS = en.datePicker.months;

function parseLocal(s: string): Date | null {
  if (!s) return null;
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function toISO(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function fmtDisplay(s: string): string {
  const d = parseLocal(s);
  if (!d) return "";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function getDays(year: number, month: number): (number | null)[] {
  const first = new Date(year, month, 1).getDay();
  const total = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = Array(first).fill(null);
  for (let i = 1; i <= total; i++) cells.push(i);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export default function DatePicker({
  value,
  onChange,
  id,
  placeholder = en.datePicker.defaultPlaceholder,
  size = "md",
  align = "left",
}: Props) {
  const selected = parseLocal(value);
  const today = new Date();

  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const [view, setView] = useState({
    year: selected?.getFullYear() ?? today.getFullYear(),
    month: selected?.getMonth() ?? today.getMonth(),
  });

  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setMounted(true); }, []);

  const updatePos = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const popoverWidth = 280;
    const left = align === "right"
      ? rect.right - popoverWidth + window.scrollX
      : rect.left + window.scrollX;
    setPos({ top: rect.bottom + window.scrollY + 6, left });
  }, [align]);

  useEffect(() => {
    if (!open) return;
    updatePos();
    const handler = (e: MouseEvent) => {
      if (
        triggerRef.current?.contains(e.target as Node) ||
        popoverRef.current?.contains(e.target as Node)
      ) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    window.addEventListener("scroll", updatePos, true);
    window.addEventListener("resize", updatePos);
    return () => {
      document.removeEventListener("mousedown", handler);
      window.removeEventListener("scroll", updatePos, true);
      window.removeEventListener("resize", updatePos);
    };
  }, [open, updatePos]);

  const prevMonth = () =>
    setView((v) => v.month === 0 ? { year: v.year - 1, month: 11 } : { ...v, month: v.month - 1 });
  const nextMonth = () =>
    setView((v) => v.month === 11 ? { year: v.year + 1, month: 0 } : { ...v, month: v.month + 1 });

  const cells = getDays(view.year, view.month);

  const isSelected = (d: number) =>
    selected?.getFullYear() === view.year &&
    selected?.getMonth() === view.month &&
    selected?.getDate() === d;

  const isToday = (d: number) =>
    today.getFullYear() === view.year &&
    today.getMonth() === view.month &&
    today.getDate() === d;

  const pick = (d: number) => {
    onChange(toISO(new Date(view.year, view.month, d)));
    setOpen(false);
  };

  const popover = mounted && open ? createPortal(
    <div
      ref={popoverRef}
      style={{
        position: "absolute",
        top: pos.top,
        left: pos.left,
        zIndex: 9999,
        background: "#fff",
        border: "1px solid var(--border)",
        borderRadius: "1rem",
        boxShadow: "0 16px 48px rgba(0,0,0,0.14)",
        padding: "1rem",
        width: "280px",
        userSelect: "none",
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <button
          type="button"
          onClick={prevMonth}
          className="w-7 h-7 flex items-center justify-center rounded-lg transition-colors"
          style={{ color: "var(--text-secondary)" }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "#f1f5f9"; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <span className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>
          {MONTHS[view.month]} {view.year}
        </span>
        <button
          type="button"
          onClick={nextMonth}
          className="w-7 h-7 flex items-center justify-center rounded-lg transition-colors"
          style={{ color: "var(--text-secondary)" }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "#f1f5f9"; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Weekday headers */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "2px", marginBottom: "4px" }}>
        {DAYS.map((d) => (
          <div key={d} style={{ textAlign: "center", fontSize: "0.6875rem", fontWeight: 700, color: "var(--text-muted)", letterSpacing: "0.05em", padding: "2px 0" }}>
            {d}
          </div>
        ))}
      </div>

      {/* Day cells */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "2px" }}>
        {cells.map((d, i) => {
          if (!d) return <div key={i} />;
          const sel = isSelected(d);
          const tod = isToday(d);
          return (
            <button
              key={i}
              type="button"
              onClick={() => pick(d)}
              style={{
                height: "34px",
                borderRadius: "0.5rem",
                fontSize: "0.8125rem",
                fontWeight: sel ? 700 : tod ? 600 : 400,
                background: sel ? "#6366f1" : "transparent",
                color: sel ? "#fff" : tod ? "#6366f1" : "var(--text-primary)",
                border: tod && !sel ? "1.5px solid rgba(99,102,241,0.4)" : "none",
                cursor: "pointer",
                transition: "background 0.1s, color 0.1s",
              }}
              onMouseEnter={(e) => {
                if (!sel) {
                  (e.currentTarget as HTMLElement).style.background = "rgba(99,102,241,0.08)";
                  (e.currentTarget as HTMLElement).style.color = "#6366f1";
                }
              }}
              onMouseLeave={(e) => {
                if (!sel) {
                  (e.currentTarget as HTMLElement).style.background = "transparent";
                  (e.currentTarget as HTMLElement).style.color = tod ? "#6366f1" : "var(--text-primary)";
                }
              }}
            >
              {d}
            </button>
          );
        })}
      </div>

      {/* Today shortcut */}
      <div className="mt-3 pt-3" style={{ borderTop: "1px solid var(--border)" }}>
        <button
          type="button"
          onClick={() => {
            onChange(toISO(today));
            setView({ year: today.getFullYear(), month: today.getMonth() });
            setOpen(false);
          }}
          className="text-xs font-semibold"
          style={{ color: "var(--accent)" }}
        >
          {en.datePicker.todayLabel}
        </button>
      </div>
    </div>,
    document.body
  ) : null;

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={
          size === "sm"
            ? "input-sm flex items-center justify-between gap-1.5 text-left cursor-pointer w-full"
            : "input flex items-center justify-between gap-2 text-left cursor-pointer"
        }
        style={{ color: value ? "var(--text-primary)" : "var(--text-muted)" }}
      >
        <span style={{ fontSize: size === "sm" ? "0.8125rem" : undefined }}>
          {value ? fmtDisplay(value) : placeholder}
        </span>
        <svg className="w-4 h-4 shrink-0" style={{ color: "var(--text-muted)" }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </button>
      {popover}
    </div>
  );
}
