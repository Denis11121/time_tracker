"use client";

import { en } from "@/lib/en";

type Props = {
  value: string; // "HH:MM"
  onChange: (value: string) => void;
  id?: string;
  placeholder?: string;
};

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));

export default function TimePicker({ value, onChange, id, placeholder }: Props) {
  const [hh, mm] = value ? value.split(":") : ["", ""];

  const handleHour = (h: string) => onChange(`${h}:${mm || "00"}`);
  const handleMinute = (m: string) => onChange(`${hh || "00"}:${m}`);

  return (
    <div className="flex items-center gap-1.5">
      <div className="relative flex-1">
        <select
          id={id}
          value={hh || ""}
          onChange={(e) => handleHour(e.target.value)}
          className="input appearance-none text-center pr-2"
          style={{
            color: hh ? "var(--text-primary)" : "var(--text-muted)",
            fontFamily: "var(--font-geist-mono)",
            backgroundImage: "none",
          }}
        >
          <option value="" disabled>{en.timePicker.hourPlaceholder}</option>
          {HOURS.map((h) => (
            <option key={h} value={h}>{h}</option>
          ))}
        </select>
      </div>

      <span
        className="text-lg font-bold select-none"
        style={{ color: "var(--text-muted)" }}
      >
        :
      </span>

      <div className="relative flex-1">
        <select
          value={mm || ""}
          onChange={(e) => handleMinute(e.target.value)}
          className="input appearance-none text-center pr-2"
          style={{
            color: mm ? "var(--text-primary)" : "var(--text-muted)",
            fontFamily: "var(--font-geist-mono)",
            backgroundImage: "none",
          }}
        >
          <option value="" disabled>{en.timePicker.minutePlaceholder}</option>
          {MINUTES.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
