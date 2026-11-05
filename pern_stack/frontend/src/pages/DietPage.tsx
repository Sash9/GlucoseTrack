
import { useState } from "react";
/*
import { fetchGPTResponse } from "../store/fetchGPTResponse";

function DietPage() {
  const [ingredients, setIngredients] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ preparationMethod?: string; nutritionalInformations?: string } | null>(null);

  const onGenerate = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await fetchGPTResponse(ingredients);
      setResult(data);
    } catch (e: any) {
      setError(e?.message || "Failed to generate recipe");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-xl font-semibold">AI Recipe Generator</h2>
      <textarea
        className="w-full border rounded p-2"
        rows={4}
        placeholder="Enter ingredients, e.g. chicken, rice, broccoli"
        value={ingredients}
        onChange={(e) => setIngredients(e.target.value)}
      />
      <button
        onClick={onGenerate}
        disabled={loading || !ingredients.trim()}
        className="px-4 py-2 rounded bg-blue-600 text-white disabled:opacity-50"
      >
        {loading ? "Generating..." : "Generate Recipe"}
      </button>

      {error && <p className="text-red-600">{error}</p>}

      {result && (
        <div className="space-y-2 border rounded p-3 bg-white">
          <div>
            <h3 className="font-medium">Preparation Method</h3>
            <p className="text-gray-700 whitespace-pre-wrap">{result.preparationMethod}</p>
          </div>
          <div>
            <h3 className="font-medium">Nutritional Informations</h3>
            <p className="text-gray-700 whitespace-pre-wrap">{result.nutritionalInformations}</p>
          </div>
        </div>
      )}
    </div>
  );
}


*/
function DietPage() {

  return (
    <div>
      <h1>Diet Page</h1>
    </div>
  );
}

export default DietPage;

