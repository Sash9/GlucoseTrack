import { useEffect } from "react"
import { RefreshCw, RefreshCwIcon } from "lucide-react"
import { GlucoseStats } from "@/components/GlucoseStats.js";

// @ts-ignore
import { useGlucose } from "../store/useGlucose.js";

function HomePage() {

  const {glucose, loading, error, fetchGlucose} = useGlucose()

  useEffect(() => {
    fetchGlucose()
  },[fetchGlucose])

  console.log("glucose",glucose);

  const latest = Array.isArray(glucose) ? glucose[0] : undefined;

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">

      <button className="btn btn-ghost btn-circle" onClick={fetchGlucose}>
        <RefreshCwIcon className="size-5" />
      </button>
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