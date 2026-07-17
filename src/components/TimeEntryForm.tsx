"use client";

import { useState } from "react";
import { createTimeEntry, updateTimeEntry, TimeEntryInput } from "@/app/actions";
import { DEFAULT_CLIENTS } from "@/lib/constants";
import { en } from "@/lib/en";
import { useToast } from "./ToastProvider";
import DatePicker from "./DatePicker";
import TimePicker from "./TimePicker";

type Prefill = { date: string; startTime: string; endTime: string };

type Props = {
  clients: string[];
  editEntry?: {
    id: string;
    date: string;
    startTime: string;
    endTime: string;
    client: string;
    matter: string | null;
    billable: boolean;
    notes: string | null;
  } | null;
  prefill?: Prefill;
  onDone: () => void;
};

type FormState = TimeEntryInput & { customClient: string };

function today() {
  return new Date().toISOString().split("T")[0];
}

function calcDurationLabel(start: string, end: string): string {
  if (!start || !end) return "";
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  const mins = eh * 60 + em - (sh * 60 + sm);
  if (mins <= 0) return "";
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${m > 0 ? m + "m" : ""}`.trim() : `${m}m`;
}

export default function TimeEntryForm({ clients, editEntry, prefill, onDone }: Props) {
  const { addToast } = useToast();
  const allClients = Array.from(new Set([...DEFAULT_CLIENTS, ...clients]));
  const isCustom = !!editEntry && !allClients.includes(editEntry.client);

  const [form, setForm] = useState<FormState>({
    date: editEntry?.date ?? prefill?.date ?? today(),
    startTime: editEntry?.startTime ?? prefill?.startTime ?? "",
    endTime: editEntry?.endTime ?? prefill?.endTime ?? "",
    client: isCustom ? "" : (editEntry?.client ?? ""),
    matter: editEntry?.matter ?? "",
    billable: editEntry?.billable ?? true,
    notes: editEntry?.notes ?? "",
    customClient: isCustom ? editEntry.client : "",
  });
  const [useCustomClient, setUseCustomClient] = useState(isCustom);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const duration = calcDurationLabel(form.startTime, form.endTime);

  const set = <K extends keyof FormState>(field: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const client = useCustomClient ? form.customClient.trim() : form.client;
    if (!client) return setError(en.timeEntryForm.errorClient);
    if (!form.startTime || !form.endTime)
      return setError(en.timeEntryForm.errorTime);

    setLoading(true);
    try {
      const payload: TimeEntryInput = {
        date: form.date,
        startTime: form.startTime,
        endTime: form.endTime,
        client,
        matter: form.matter || undefined,
        billable: form.billable,
        notes: form.notes || undefined,
      };
      if (editEntry) {
        await updateTimeEntry(editEntry.id, payload);
        addToast(en.toasts.updated);
      } else {
        await createTimeEntry(payload);
        addToast(en.toasts.created);
      }
      onDone();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : en.timeEntryForm.errorGeneric;
      setError(msg);
      addToast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Date + Time row */}
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label htmlFor="date" className="label">{en.timeEntryForm.labelDate}</label>
          <DatePicker
            id="date"
            value={form.date}
            onChange={(v) => set("date", v)}
          />
        </div>
        <div>
          <label htmlFor="startTime" className="label">{en.timeEntryForm.labelStart}</label>
          <TimePicker
            id="startTime"
            value={form.startTime}
            onChange={(v) => set("startTime", v)}
          />
        </div>
        <div>
          <label htmlFor="endTime" className="label">
            {en.timeEntryForm.labelEnd}
            {duration && (
              <span
                className="ml-2 font-bold normal-case"
                style={{ color: "var(--accent)", fontFamily: "var(--font-geist-mono)", fontSize: "0.7rem" }}
              >
                → {duration}
              </span>
            )}
          </label>
          <TimePicker
            id="endTime"
            value={form.endTime}
            onChange={(v) => set("endTime", v)}
          />
        </div>
      </div>

      {/* Client + Matter */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="client" className="label">{en.timeEntryForm.labelClient}</label>
          {useCustomClient ? (
            <div className="flex gap-2">
              <input
                id="client"
                type="text"
                placeholder={en.timeEntryForm.placeholderClient}
                value={form.customClient}
                onChange={(e) => set("customClient", e.target.value)}
                className="input flex-1"
                autoFocus
              />
              <button
                type="button"
                onClick={() => { setUseCustomClient(false); set("customClient", ""); }}
                className="text-xs px-2 rounded-lg transition-colors"
                style={{ color: "var(--text-muted)" }}
              >
                ✕
              </button>

            </div>
          ) : (
            <div className="flex gap-2">
              <select
                id="client"
                value={form.client}
                onChange={(e) => set("client", e.target.value)}
                className="input flex-1"
              >
                <option value="">{en.timeEntryForm.selectClientOption}</option>
                {allClients.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setUseCustomClient(true)}
                className="text-xs px-2.5 rounded-lg font-semibold transition-colors whitespace-nowrap"
                style={{
                  background: "rgba(99,102,241,0.1)",
                  color: "var(--accent)",
                  border: "1px solid rgba(99,102,241,0.2)",
                }}
              >
                {en.timeEntryForm.newClientLabel}
              </button>
            </div>
          )}
        </div>
        <div>
          <label htmlFor="matter" className="label">{en.timeEntryForm.labelMatter}</label>
          <input
            id="matter"
            type="text"
            placeholder={en.timeEntryForm.placeholderMatter}
            value={form.matter ?? ""}
            onChange={(e) => set("matter", e.target.value)}
            className="input"
          />
        </div>
      </div>

      {/* Notes */}
      <div>
        <label htmlFor="notes" className="label">{en.timeEntryForm.labelNotes}</label>
        <textarea
          id="notes"
          rows={2}
          placeholder={en.timeEntryForm.placeholderNotes}
          value={form.notes ?? ""}
          onChange={(e) => set("notes", e.target.value)}
          className="input resize-none"
        />
      </div>

      {/* Billable toggle + actions */}
      <div className="flex items-center justify-between pt-1">
        <button
          type="button"
          onClick={() => set("billable", !form.billable)}
          className="flex items-center gap-3 group"
        >
          <div
            className="relative w-10 h-[22px] rounded-full transition-all duration-200"
            style={{
              background: form.billable
                ? "linear-gradient(90deg, #059669, #34d399)"
                : "#cbd5e1",
              boxShadow: form.billable ? "0 0 12px rgba(16,185,129,0.3)" : "none",
            }}
          >
            <div
              className="absolute top-[3px] w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200"
              style={{ transform: form.billable ? "translateX(22px)" : "translateX(3px)" }}
            />
          </div>
          <span
            className="text-sm font-medium transition-colors"
            style={{ color: form.billable ? "#34d399" : "var(--text-secondary)" }}
          >
            {form.billable ? en.timeEntryForm.toggleBillable : en.timeEntryForm.toggleNonBillable}
          </span>
        </button>

        <div className="flex gap-2">
          <button type="button" onClick={onDone} className="btn-secondary">
            {en.timeEntryForm.cancelLabel}
          </button>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                {en.timeEntryForm.savingLabel}
              </span>
            ) : editEntry ? en.timeEntryForm.submitEdit : en.timeEntryForm.submitCreate}
          </button>
        </div>
      </div>

      {error && (
        <p
          className="text-xs rounded-lg px-3 py-2"
          style={{
            background: "rgba(239,68,68,0.1)",
            color: "#f87171",
            border: "1px solid rgba(239,68,68,0.2)",
          }}
        >
          {error}
        </p>
      )}
    </form>
  );
}
