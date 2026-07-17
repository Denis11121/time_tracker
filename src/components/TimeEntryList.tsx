"use client";

import { useState } from "react";
import { deleteTimeEntry } from "@/app/actions";
import { fmtDuration, fmtDate } from "@/lib/utils";
import { en } from "@/lib/en";
import { useToast } from "./ToastProvider";
import TimeEntryForm from "./TimeEntryForm";

type Entry = {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  duration: number;
  client: string;
  matter: string | null;
  billable: boolean;
  notes: string | null;
};

type Props = {
  entries: Entry[];
  clients: string[];
};

export default function TimeEntryList({ entries, clients }: Props) {
  const { addToast } = useToast();
  const [editId, setEditId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    setConfirmId(null);
    await deleteTimeEntry(id);
    setDeletingId(null);
    addToast(en.toasts.deleted);
  };

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <div
          className="w-12 h-12 rounded-2xl flex items-center justify-center"
          style={{ background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)" }}
        >
          <svg className="w-5 h-5" style={{ color: "var(--accent)" }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <p className="text-sm font-medium" style={{ color: "var(--text-secondary)" }}>
          {en.timeEntryList.empty}
        </p>
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
          {en.timeEntryList.emptyHint}
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y" style={{ borderColor: "var(--border)" }}>
      {entries.map((entry) =>
        editId === entry.id ? (
          <div key={entry.id} className="py-5">
            <p className="section-title mb-4">{en.timeEntryList.editTitle}</p>
            <TimeEntryForm
              clients={clients}
              editEntry={entry}
              onDone={() => setEditId(null)}
            />
          </div>
        ) : (
          <div
            key={entry.id}
            className="group flex items-start gap-4 py-4 transition-colors"
            style={{ borderColor: "var(--border)" }}
            onMouseLeave={() => setConfirmId(null)}
          >
            {/* Date + time */}
            <div className="w-[90px] sm:w-[110px] shrink-0 pt-0.5">
              <p className="text-xs sm:text-sm font-semibold" style={{ color: "var(--text-secondary)" }}>
                {fmtDate(entry.date)}
              </p>
              <p
                className="text-[11px] sm:text-xs mt-0.5 tabular-nums"
                style={{ color: "var(--text-muted)", fontFamily: "var(--font-geist-mono)" }}
              >
                {entry.startTime}–{entry.endTime}
              </p>
            </div>

            {/* Client + matter + notes */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className="text-base font-semibold"
                  style={{ color: "var(--text-primary)" }}
                >
                  {entry.client}
                </span>
                {entry.matter && (
                  <span
                    className="text-xs px-2.5 py-0.5 rounded-full"
                    style={{
                      background: "#f1f5f9",
                      color: "var(--text-secondary)",
                      border: "1px solid var(--border)",
                    }}
                  >
                    {entry.matter}
                  </span>
                )}
                <span className={entry.billable ? "badge-billable" : "badge-nonbillable"}>
                  {entry.billable ? en.timeEntryList.badgeBillable : en.timeEntryList.badgeNonBillable}
                </span>
              </div>
              {entry.notes && (
                <p
                  className="text-sm mt-1 truncate"
                  style={{ color: "var(--text-muted)" }}
                >
                  {entry.notes}
                </p>
              )}
            </div>

            {/* Duration */}
            <div className="text-right shrink-0 pt-0.5">
              <p
                className="text-lg font-bold tabular-nums"
                style={{
                  color: "var(--text-primary)",
                  fontFamily: "var(--font-geist-mono)",
                }}
              >
                {fmtDuration(entry.duration)}
              </p>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1 shrink-0 pt-0.5">
              <button
                onClick={() => { setEditId(entry.id); setConfirmId(null); }}
                className="p-1.5 rounded-lg transition-colors"
                style={{ color: "var(--text-secondary)", background: "#f1f5f9", border: "1px solid var(--border)", cursor: "pointer" }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.color = "var(--accent)";
                  (e.currentTarget as HTMLButtonElement).style.background = "rgba(99,102,241,0.1)";
                  (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(99,102,241,0.3)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.color = "var(--text-secondary)";
                  (e.currentTarget as HTMLButtonElement).style.background = "#f1f5f9";
                  (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--border)";
                }}
                title={en.timeEntryList.editLabel}
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>

              {confirmId === entry.id ? (
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleDelete(entry.id)}
                    disabled={deletingId === entry.id}
                    className="text-[11px] font-semibold px-2 py-1 rounded-lg transition-colors disabled:opacity-40"
                    style={{ background: "rgba(239,68,68,0.15)", color: "#f87171", border: "1px solid rgba(239,68,68,0.2)" }}
                  >
                    {deletingId === entry.id ? en.timeEntryList.deletingLabel : en.timeEntryList.deleteLabel}
                  </button>
                  <button
                    onClick={() => setConfirmId(null)}
                    className="text-[11px] px-2 py-1 rounded-lg"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {en.timeEntryList.cancelLabel}
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmId(entry.id)}
                  className="p-1.5 rounded-lg transition-colors"
                  style={{ color: "#ef4444", background: "#fef2f2", border: "1px solid #fecaca", cursor: "pointer" }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.background = "#fee2e2";
                    (e.currentTarget as HTMLButtonElement).style.borderColor = "#fca5a5";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.background = "#fef2f2";
                    (e.currentTarget as HTMLButtonElement).style.borderColor = "#fecaca";
                  }}
                  title={en.timeEntryList.deleteLabel}
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        )
      )}
    </div>
  );
}
