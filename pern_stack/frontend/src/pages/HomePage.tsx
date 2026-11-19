import { useEffect } from "react"
import { RefreshCwIcon } from "lucide-react"
import { GlucoseStats } from "@/components/GlucoseStats.js";

// @ts-ignore
import { useGlucose } from "../store/useGlucose.js";

// Dexcom records a new reading every 5 minutes
const REFRESH_INTERVAL_MS = 5 * 60 * 1000;

function HomePage() {

  const {glucose, loading, refreshing, error, lastChecked, syncGlucose} = useGlucose()

  useEffect(() => {
    syncGlucose();

    // Refresh every 5 minutes, even while the window is covered or in the
    // background (the backend skips Dexcom if the newest reading is still fresh)
    const intervalId = setInterval(syncGlucose, REFRESH_INTERVAL_MS);

    // Also refresh right away when coming back to the tab
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") syncGlucose();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      clearInterval(intervalId);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [syncGlucose])

  const latest = Array.isArray(glucose) ? glucose[0] : undefined;

  return (
    <main className="mx-auto max-w-3xl px-5 pb-16 pt-8 sm:pt-12">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <h1 className="font-display text-4xl font-extrabold tracking-tight text-glu-ink sm:text-5xl">
          Current glucose
        </h1>
        <button
          type="button"
          onClick={syncGlucose}
          disabled={refreshing}
          className="group -ml-3 flex items-center sm:-mr-3 sm:ml-0 gap-2 rounded-full px-3 py-1.5 text-sm text-glu-muted transition-colors hover:bg-glu-band hover:text-glu-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-glu-frame disabled:cursor-wait"
          aria-label="Refresh glucose reading"
        >
          <RefreshCwIcon
            className={`size-4 transition-transform motion-reduce:animate-none ${refreshing ? "animate-spin" : "group-hover:rotate-45"}`}
            aria-hidden="true"
          />
          <span aria-live="polite">
            {refreshing
              ? "Checking…"
              : lastChecked
                ? `Last checked ${lastChecked.toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit" })}`
                : "Refresh"}
          </span>
        </button>
      </div>

      {error && (
        <div role="alert" className="mb-5 rounded-xl border border-glu-low/30 bg-glu-low/5 px-4 py-3 text-sm text-glu-low">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex h-72 items-center justify-center gap-3 rounded-2xl border-[1.5px] border-glu-rule bg-white text-glu-muted">
          <RefreshCwIcon className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
          Getting your latest reading…
        </div>
      ) : latest ? (
        <GlucoseStats glucose={latest} />
      ) : (
        <div className="flex h-72 flex-col items-center justify-center gap-1 rounded-2xl border-[1.5px] border-glu-rule bg-white text-center">
          <p className="font-medium text-glu-ink">No readings yet</p>
          <p className="text-sm text-glu-muted">Readings appear here once the backend syncs with Dexcom.</p>
        </div>
      )}
    </main>
  );
}





export default HomePage;