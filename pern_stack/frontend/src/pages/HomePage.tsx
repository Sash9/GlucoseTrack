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
    <main className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-8">

      <button
        className="btn btn-ghost btn-circle disabled:opacity-50"
        onClick={syncGlucose}
        disabled={refreshing}
        title="Refresh"
      >
        <RefreshCwIcon className={`size-5 ${refreshing ? "animate-spin" : ""}`} />
      </button>
      {lastChecked && (
        <span className="text-sm text-muted-foreground">
          Last checked {lastChecked.toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit" })}
        </span>
      )}
      </div>

      {error && <div className="alert alert-error mb-8">{error}</div>}

      

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="loading loading-spinner loading-lg" />
          </div>
        ) : latest ? (
          <GlucoseStats glucose={latest} />
        ) : (
          <div className="h-64 flex items-center justify-center">No data yet</div>
        )}
      </div>


      



    </main>
  );
}





export default HomePage;