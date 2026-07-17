import { Suspense } from "react";
import { getTimeEntries, getClients, getSummary } from "@/app/actions";
import { MOCK_USER } from "@/lib/constants";
import { en } from "@/lib/en";
import Dashboard from "@/components/Dashboard";
import TimeEntryList from "@/components/TimeEntryList";
import FilterBar from "@/components/FilterBar";
import ExportButton from "@/components/ExportButton";
import LogTimeButton from "@/components/LogTimeButton";
import TimerButton from "@/components/TimerButton";

type SearchParams = Promise<{
  client?: string;
  billable?: string;
  from?: string;
  to?: string;
}>;

export default async function Home({ searchParams }: { searchParams: SearchParams }) {
  const filters = await searchParams;
  const [entries, clients, summary] = await Promise.all([
    getTimeEntries(filters),
    getClients(),
    getSummary(),
  ]);

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>
      {/* Header */}
      <header
        className="sticky top-0 z-20"
        style={{
          background: "rgba(255,255,255,0.85)",
          borderBottom: "1px solid var(--border)",
          backdropFilter: "blur(16px)",
        }}
      >
        <div className="max-w-6xl mx-auto px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{
                background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                boxShadow: "0 0 16px rgba(99,102,241,0.35)",
              }}
            >
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h1
                className="text-xl font-bold leading-tight tracking-tight"
                style={{ color: "var(--text-primary)" }}
              >
                {en.app.name}
              </h1>
              <p className="text-xs leading-tight" style={{ color: "var(--text-muted)" }}>
                {en.app.tagline}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div
              className="flex items-center gap-2 px-3 py-1.5 rounded-full"
              style={{ background: "#f8fafc", border: "1px solid var(--border)" }}
            >
              <div
                className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold"
                style={{
                  background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                  color: "#fff",
                }}
              >
                {MOCK_USER.initial}
              </div>
              <span className="text-xs font-medium hidden sm:inline" style={{ color: "var(--text-secondary)" }}>
                {MOCK_USER.name}
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 lg:py-6">
        {/* Mobile: buttons full width */}
        <div className="lg:hidden mb-4 space-y-2">
          <LogTimeButton clients={clients} />
          <TimerButton clients={clients} />
        </div>

        <div className="flex flex-col lg:flex-row gap-5 lg:gap-6 items-start">
          {/* Sidebar */}
          <aside className="w-full lg:w-72 lg:shrink-0 lg:sticky lg:top-[61px] space-y-3">
            {/* Hidden on mobile — buttons are above */}
            <div className="hidden lg:block space-y-2">
              <LogTimeButton clients={clients} />
              <TimerButton clients={clients} />
            </div>

            <div
              className="rounded-2xl p-5"
              style={{ background: "var(--card)", border: "1px solid var(--border)" }}
            >
              <p className="section-title mb-4">Overview</p>
              <Dashboard summary={summary} />
            </div>
          </aside>

          {/* Main content */}
          <main className="w-full lg:flex-1 min-w-0">
            <div
              className="rounded-2xl overflow-hidden"
              style={{ background: "var(--card)", border: "1px solid var(--border)" }}
            >
              {/* Table header */}
              <div
                className="px-4 sm:px-5 py-4 flex flex-col gap-3"
                style={{ borderBottom: "1px solid var(--border)" }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                      {en.page.timeEntriesHeading}
                    </p>
                    <span
                      className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                      style={{
                        background: "rgba(99,102,241,0.1)",
                        color: "var(--accent)",
                        border: "1px solid rgba(99,102,241,0.2)",
                      }}
                    >
                      {entries.length}
                    </span>
                  </div>
                  <ExportButton entries={entries} />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Suspense>
                    <FilterBar clients={clients} />
                  </Suspense>
                </div>
              </div>

              <div className="px-4 sm:px-5">
                <TimeEntryList entries={entries} clients={clients} />
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
