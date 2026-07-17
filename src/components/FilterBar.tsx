"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { en } from "@/lib/en";
import DatePicker from "./DatePicker";

type Props = { clients: string[] };

export default function FilterBar({ clients }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const update = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) params.set(key, value);
      else params.delete(key);
      router.replace(`${pathname}?${params.toString()}`);
    },
    [searchParams, router, pathname]
  );

  const clear = () => router.replace(pathname);

  const hasFilters =
    searchParams.has("client") ||
    searchParams.has("billable") ||
    searchParams.has("from") ||
    searchParams.has("to");

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        value={searchParams.get("client") ?? ""}
        onChange={(e) => update("client", e.target.value)}
        className="input-sm"
      >
        <option value="">{en.filterBar.allClients}</option>
        {clients.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>

      <select
        value={searchParams.get("billable") ?? ""}
        onChange={(e) => update("billable", e.target.value)}
        className="input-sm"
      >
        <option value="">{en.filterBar.allTypes}</option>
        <option value="true">{en.filterBar.billable}</option>
        <option value="false">{en.filterBar.nonBillable}</option>
      </select>

      <div className="flex items-center gap-1.5">
        <div style={{ width: "120px" }}>
          <DatePicker
            value={searchParams.get("from") ?? ""}
            onChange={(v) => update("from", v)}
            placeholder={en.filterBar.fromPlaceholder}
            size="sm"
          />
        </div>
        <span className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>{en.filterBar.rangeSeparator}</span>
        <div style={{ width: "120px" }}>
          <DatePicker
            value={searchParams.get("to") ?? ""}
            onChange={(v) => update("to", v)}
            placeholder={en.filterBar.toPlaceholder}
            size="sm"
            align="right"
          />
        </div>
      </div>

      {hasFilters && (
        <button
          onClick={clear}
          className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors"
          style={{
            background: "rgba(239,68,68,0.08)",
            color: "#ef4444",
            border: "1px solid rgba(239,68,68,0.2)",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.background = "rgba(239,68,68,0.15)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.background = "rgba(239,68,68,0.08)";
          }}
        >
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
          {en.filterBar.clearFilters}
        </button>
      )}
    </div>
  );
}
