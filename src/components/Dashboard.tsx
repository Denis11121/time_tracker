import { fmtDuration } from "@/lib/utils";
import { en } from "@/lib/en";

type Summary = {
  totalHours: number;
  billableHours: number;
  nonBillableHours: number;
  byClient: Record<string, { billable: number; nonBillable: number }>;
};

export default function Dashboard({ summary }: { summary: Summary }) {
  const billablePct =
    summary.totalHours > 0
      ? Math.round((summary.billableHours / summary.totalHours) * 100)
      : 0;

  const clients = Object.entries(summary.byClient).sort(
    (a, b) =>
      b[1].billable + b[1].nonBillable - (a[1].billable + a[1].nonBillable)
  );

  return (
    <div className="space-y-6">
      {/* Total hours — hero stat */}
      <div className="text-center py-2">
        <p className="section-title mb-2">{en.dashboard.totalLogged}</p>
        <p
          className="text-5xl font-bold tabular-nums tracking-tight"
          style={{ color: "var(--accent)", fontFamily: "var(--font-geist-mono)" }}
        >
          {fmtDuration(summary.totalHours)}
        </p>
      </div>

      {/* Billable / Non-billable split */}
      <div className="space-y-3">
        <BillableBar
          label={en.dashboard.billable}
          hours={summary.billableHours}
          total={summary.totalHours}
          pct={billablePct}
          color="success"
        />
        <BillableBar
          label={en.dashboard.nonBillable}
          hours={summary.nonBillableHours}
          total={summary.totalHours}
          pct={100 - billablePct}
          color="muted"
        />
      </div>

      {/* Per-client breakdown */}
      {clients.length > 0 && (
        <div>
          <p className="section-title mb-3">{en.dashboard.byClient}</p>
          <div className="space-y-3">
            {clients.map(([client, hours]) => {
              const total = hours.billable + hours.nonBillable;
              const pct =
                summary.totalHours > 0
                  ? Math.round((total / summary.totalHours) * 100)
                  : 0;
              const bPct =
                total > 0 ? Math.round((hours.billable / total) * 100) : 0;

              return (
                <div key={client} className="group">
                  <div className="flex justify-between items-baseline mb-2">
                    <span
                      className="text-sm font-semibold truncate max-w-[130px]"
                      style={{ color: "var(--text-primary)" }}
                      title={client}
                    >
                      {client}
                    </span>
                    <span
                      className="text-sm font-bold tabular-nums shrink-0 ml-2"
                      style={{
                        color: "var(--text-secondary)",
                        fontFamily: "var(--font-geist-mono)",
                      }}
                    >
                      {fmtDuration(total)}
                    </span>
                  </div>
                  <div
                    className="h-2.5 rounded-full overflow-hidden"
                    style={{ background: "#dde3ed" }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${pct}%`,
                        background:
                          bPct > 50
                            ? "linear-gradient(90deg, #6366f1, #10b981)"
                            : "linear-gradient(90deg, #6366f1, #475569)",
                      }}
                    />
                  </div>
                  {hours.billable > 0 && (
                    <p
                      className="text-xs mt-1.5 font-medium"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {fmtDuration(hours.billable)} {en.dashboard.billableSuffix} · {bPct}%
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {summary.totalHours === 0 && (
        <p
          className="text-xs text-center py-4"
          style={{ color: "var(--text-muted)" }}
        >
          {en.dashboard.noData}
        </p>
      )}
    </div>
  );
}

function BillableBar({
  label,
  hours,
  total,
  pct,
  color,
}: {
  label: string;
  hours: number;
  total: number;
  pct: number;
  color: "success" | "muted";
}) {
  const isSuccess = color === "success";
  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <div className="flex items-center gap-2">
          <div
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{
              background: isSuccess ? "var(--success)" : "#94a3b8",
            }}
          />
          <span className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
            {label}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="text-sm tabular-nums font-bold"
            style={{
              color: isSuccess ? "#059669" : "var(--text-secondary)",
              fontFamily: "var(--font-geist-mono)",
            }}
          >
            {fmtDuration(hours)}
          </span>
          <span
            className="text-xs font-semibold w-9 text-right"
            style={{ color: isSuccess ? "#059669" : "var(--text-muted)" }}
          >
            {total > 0 ? `${pct}%` : en.dashboard.emDash}
          </span>
        </div>
      </div>
      <div
        className="h-3 rounded-full overflow-hidden"
        style={{ background: "#dde3ed" }}
      >
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{
            width: `${pct}%`,
            background: isSuccess
              ? "linear-gradient(90deg, #059669, #10b981)"
              : "linear-gradient(90deg, #94a3b8, #cbd5e1)",
          }}
        />
      </div>
    </div>
  );
}
