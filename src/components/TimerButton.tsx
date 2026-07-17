"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { en } from "@/lib/en";
import TimeEntryForm from "./TimeEntryForm";

const STORAGE_KEY = "lextime_timer_start";

function toHHMM(date: Date) {
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function toYMD(date: Date) {
  return date.toISOString().split("T")[0];
}

function fmtElapsed(secs: number) {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

type Prefill = { date: string; startTime: string; endTime: string };

export default function TimerButton({ clients }: { clients: string[] }) {
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [prefill, setPrefill] = useState<Prefill | null>(null);
  const [mounted, setMounted] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const ts = parseInt(saved, 10);
      setStartedAt(ts);
      setElapsed(Math.floor((Date.now() - ts) / 1000));
    }
  }, []);

  useEffect(() => {
    if (startedAt !== null) {
      intervalRef.current = setInterval(() => {
        setElapsed(Math.floor((Date.now() - startedAt) / 1000));
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [startedAt]);

  const start = () => {
    const now = Date.now();
    localStorage.setItem(STORAGE_KEY, String(now));
    setStartedAt(now);
    setElapsed(0);
  };

  const stop = () => {
    if (!startedAt) return;
    const startDate = new Date(startedAt);
    setPrefill({
      date: toYMD(startDate),
      startTime: toHHMM(startDate),
      endTime: toHHMM(new Date()),
    });
    localStorage.removeItem(STORAGE_KEY);
    setStartedAt(null);
    setElapsed(0);
  };

  const startTime = startedAt ? toHHMM(new Date(startedAt)) : "";
  const isRunning = startedAt !== null;

  const modal = prefill && mounted ? createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(15,23,42,0.5)", backdropFilter: "blur(4px)" }}
      onClick={(e) => { if (e.target === e.currentTarget) setPrefill(null); }}
    >
      <div
        className="w-full max-w-2xl rounded-2xl shadow-2xl"
        style={{
          background: "#fff",
          border: "1px solid var(--border)",
          boxShadow: "0 24px 64px rgba(0,0,0,0.12), 0 0 0 1px rgba(99,102,241,0.08)",
        }}
      >
        <div
          className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: "1px solid var(--border)" }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="w-1.5 h-5 rounded-full"
              style={{ background: "linear-gradient(180deg, #6366f1, #8b5cf6)" }}
            />
            <h2 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
              {en.timer.modalTitle}
            </h2>
          </div>
          <button
            onClick={() => setPrefill(null)}
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
            style={{ color: "var(--text-muted)" }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = "#f1f5f9";
              (e.currentTarget as HTMLButtonElement).style.color = "var(--text-primary)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = "transparent";
              (e.currentTarget as HTMLButtonElement).style.color = "var(--text-muted)";
            }}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="px-6 py-5">
          <TimeEntryForm
            clients={clients}
            editEntry={null}
            prefill={prefill}
            onDone={() => setPrefill(null)}
          />
        </div>
      </div>
    </div>,
    document.body
  ) : null;

  if (!isRunning) {
    return (
      <>
        <button
          onClick={start}
          className="btn-secondary w-full py-2.5 justify-center"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {en.timer.startLabel}
        </button>
        {modal}
      </>
    );
  }

  return (
    <>
      <div
        className="rounded-2xl p-4 space-y-3"
        style={{
          background: "rgba(239,68,68,0.04)",
          border: "1px solid rgba(239,68,68,0.2)",
        }}
      >
        {/* Header */}
        <div className="flex items-center gap-2">
          <span
            className="w-2 h-2 rounded-full"
            style={{
              background: "#ef4444",
              boxShadow: "0 0 6px rgba(239,68,68,0.8)",
              animation: "pulse 1.5s ease-in-out infinite",
            }}
          />
          <span
            className="text-[11px] font-bold tracking-widest uppercase"
            style={{ color: "#ef4444" }}
          >
            {en.timer.recording}
          </span>
        </div>

        {/* Elapsed */}
        <p
          className="text-3xl font-bold tabular-nums tracking-tight leading-none"
          style={{ color: "var(--text-primary)", fontFamily: "var(--font-geist-mono)" }}
        >
          {fmtElapsed(elapsed)}
        </p>

        {/* Started at */}
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
          {en.timer.startedAt} {startTime}
        </p>

        {/* Stop button */}
        <button
          onClick={stop}
          className="w-full py-2 rounded-xl text-sm font-semibold transition-colors"
          style={{
            background: "rgba(239,68,68,0.12)",
            color: "#ef4444",
            border: "1px solid rgba(239,68,68,0.25)",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background = "rgba(239,68,68,0.2)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background = "rgba(239,68,68,0.12)";
          }}
        >
          {en.timer.stopLabel}
        </button>
      </div>
      {modal}
    </>
  );
}
