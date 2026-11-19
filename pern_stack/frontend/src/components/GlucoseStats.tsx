import {
  ArrowDownIcon,
  ArrowDownRightIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  ArrowUpRightIcon,
  ChevronsDownIcon,
  ChevronsUpIcon,
  MinusIcon,
  type LucideIcon,
} from "lucide-react";

type GlucoseProps = {
  glucose?: {
    id: number;
    value: number;
    trend_description: string; // Dexcom trend, e.g. "steady", "rising slightly"
    timestamp: string;
  };
};

const TARGET_LOW = 70;
const TARGET_HIGH = 180;
// Range shown on the bar at the bottom of the card
const SCALE_MIN = 40;
const SCALE_MAX = 300;

// Dexcom trend descriptions → arrow + label
const TRENDS: Record<string, { Icon: LucideIcon; label: string }> = {
  "rising quickly": { Icon: ChevronsUpIcon, label: "Rising quickly" },
  rising: { Icon: ArrowUpIcon, label: "Rising" },
  "rising slightly": { Icon: ArrowUpRightIcon, label: "Rising slightly" },
  steady: { Icon: ArrowRightIcon, label: "Steady" },
  "falling slightly": { Icon: ArrowDownRightIcon, label: "Falling slightly" },
  falling: { Icon: ArrowDownIcon, label: "Falling" },
  "falling quickly": { Icon: ChevronsDownIcon, label: "Falling quickly" },
};
const UNKNOWN_TREND = { Icon: MinusIcon, label: "Trend unavailable" };

function getStatus(value: number | undefined) {
  if (value === undefined) return { label: "No reading", text: "text-glu-muted", bg: "bg-glu-muted" };
  if (value < TARGET_LOW) return { label: "Low", text: "text-glu-low", bg: "bg-glu-low" };
  if (value > TARGET_HIGH) return { label: "High", text: "text-glu-high", bg: "bg-glu-high" };
  return { label: "In range", text: "text-glu-ok", bg: "bg-glu-ok" };
}

const toPercent = (v: number) =>
  ((Math.min(Math.max(v, SCALE_MIN), SCALE_MAX) - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)) * 100;

export function GlucoseStats({ glucose }: GlucoseProps) {
  const currentGlucose = glucose?.value;
  const trend = TRENDS[glucose?.trend_description?.toLowerCase() ?? ""] ?? UNKNOWN_TREND;
  const status = getStatus(currentGlucose);

  const averageToday = 118;
  const timeInRange = 92; // percentage

  const readingTime = glucose?.timestamp
    ? new Date(glucose.timestamp).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
    : null;

  return (
    <section
      aria-label="Current glucose"
      className="rounded-2xl border-[1.5px] border-glu-frame bg-white"
    >
      <div className="grid sm:grid-cols-[1fr_13rem]">
        {/* Current reading */}
        <div className="px-6 pt-6 pb-5 sm:px-8 sm:pt-7">
          <div className={`flex items-center gap-3 ${status.text}`}>
            <span className="font-display text-7xl font-extrabold leading-none tracking-tight tabular-nums sm:text-8xl">
              {currentGlucose ?? "--"}
            </span>
            <trend.Icon className="size-9 shrink-0" strokeWidth={2.25} aria-hidden="true" />
          </div>
          <p className="mt-3 text-glu-muted">
            mg/dL, <span className="text-glu-ink">{trend.label.toLowerCase()}</span>
          </p>
          <p className={`mt-4 flex items-center gap-2 font-medium ${status.text}`}>
            <span className={`size-2.5 rounded-full ${status.bg}`} aria-hidden="true" />
            {status.label}
          </p>
          {readingTime && (
            <p className="mt-1 text-sm text-glu-muted">Reading from {readingTime}</p>
          )}
        </div>

        {/* Daily stats */}
        <dl className="border-t border-glu-rule px-6 py-5 sm:border-l sm:border-t-0 sm:px-6 sm:py-7">
          <div>
            <dt className="text-sm text-glu-muted">Today's avg</dt>
            <dd className="mt-1 flex items-baseline gap-1.5">
              <span className="font-display text-3xl font-bold tabular-nums text-glu-ink">{averageToday}</span>
              <span className="text-sm font-medium text-glu-muted">mg/dL</span>
            </dd>
          </div>
          <div className="mt-5 border-t border-glu-rule pt-5">
            <dt className="text-sm text-glu-muted">Time in range</dt>
            <dd className="mt-1">
              <span className="font-display text-3xl font-bold tabular-nums text-glu-ink">{timeInRange}%</span>
              <div
                className="mt-3 h-1.5 rounded-full bg-glu-band"
                role="progressbar"
                aria-valuenow={timeInRange}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Time in range"
              >
                <div className="h-full rounded-full bg-glu-ok" style={{ width: `${timeInRange}%` }} />
              </div>
            </dd>
          </div>
        </dl>
      </div>

      {/* Where the current reading sits relative to the target range */}
      <div className="border-t border-glu-rule px-6 py-5 sm:px-8">
        <div className="flex items-baseline justify-between gap-4 text-sm">
          <span className="font-medium text-glu-ink">Where you are now</span>
          <span className="text-glu-muted">
            {TARGET_LOW}–{TARGET_HIGH} mg/dL target
          </span>
        </div>
        <div className="relative mt-4 h-3 rounded-full bg-glu-page">
          <div
            className="absolute inset-y-0 rounded-full bg-glu-ok/25"
            style={{ left: `${toPercent(TARGET_LOW)}%`, right: `${100 - toPercent(TARGET_HIGH)}%` }}
          />
          {currentGlucose !== undefined && (
            <div
              className={`absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white ${status.bg} shadow-[0_0_0_1px_rgba(21,36,28,0.15)]`}
              style={{ left: `${toPercent(currentGlucose)}%` }}
              aria-hidden="true"
            />
          )}
        </div>
        <div className="relative mt-2 h-4 text-xs tabular-nums text-glu-muted" aria-hidden="true">
          <span className="absolute left-0">{SCALE_MIN}</span>
          <span className="absolute -translate-x-1/2" style={{ left: `${toPercent(TARGET_LOW)}%` }}>{TARGET_LOW}</span>
          <span className="absolute -translate-x-1/2" style={{ left: `${toPercent(TARGET_HIGH)}%` }}>{TARGET_HIGH}</span>
          <span className="absolute right-0">{SCALE_MAX}</span>
        </div>
      </div>
    </section>
  );
}
