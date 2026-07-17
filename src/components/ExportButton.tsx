"use client";

import { en } from "@/lib/en";

type Entry = {
  date: string;
  startTime: string;
  endTime: string;
  duration: number;
  client: string;
  matter: string | null;
  billable: boolean;
  notes: string | null;
};

export default function ExportButton({ entries }: { entries: Entry[] }) {
  const handleExport = () => {
    const header = en.exportButton.csvHeader;
    const rows = entries.map((e) =>
      [
        e.date,
        e.startTime,
        e.endTime,
        e.duration.toFixed(2),
        `"${e.client}"`,
        `"${e.matter ?? ""}"`,
        e.billable ? en.exportButton.csvYes : en.exportButton.csvNo,
        `"${(e.notes ?? "").replace(/"/g, '""')}"`,
      ].join(",")
    );
    const csv = [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `timesheet-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <button
      onClick={handleExport}
      disabled={entries.length === 0}
      className="btn-secondary text-xs"
    >
      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
      </svg>
      {en.exportButton.buttonLabel}
    </button>
  );
}
