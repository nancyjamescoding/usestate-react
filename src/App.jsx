import { useReducer, useCallback, useEffect } from "react";
import SelectField from "./components/Select";
import listOfGenreOption from "./store/genre.json";
import listOfMoodOption from "./store/mood.json";
import { appReducer, initialState } from "./store/reducer";

export default function App() {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const { genre, mood, level, aiResponses, loading } = state;
  const availableMoodBasedOnGenre = listOfMoodOption[genre] || [];

  // useCallback
  const fetchRecommendations = useCallback(async () => {
    if (!genre || !mood || !level) return;

    dispatch({ type: "START_FETCH" });

    try {
      const API_KEY = import.meta.env.VITE_GEMINI_KEY;
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `Recommend 6 books for a ${level} ${genre} reader feeling ${mood}. Explain why.` }] }],
          }),
        }
      );

      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "No response";
      
      dispatch({ type: "SET_RESPONSE", payload: text });
    } catch (err) {
      console.error("Gemini error:", err);
      dispatch({ type: "FETCH_ERROR" });
    }
  }, [genre, mood, level]);
  // useEffect
  useEffect(() => {
    dispatch({ type: "SET_FIELD", field: "mood", value: "" });
  }, [genre]);

  return (
    <section style={{ padding: "20px" }}>
      <SelectField
        placeholder="Genre"
        options={listOfGenreOption}
        value={genre}
        onSelect={(val) => dispatch({ type: "SET_FIELD", field: "genre", value: val })}
      />

      <SelectField
        placeholder="Mood"
        options={availableMoodBasedOnGenre}
        value={mood}
        onSelect={(val) => dispatch({ type: "SET_FIELD", field: "mood", value: val })}
      />

      <SelectField
        placeholder="Level"
        options={["Beginner", "Intermediate", "Expert"]}
        value={level}
        onSelect={(val) => dispatch({ type: "SET_FIELD", field: "level", value: val })}
      />

      <button onClick={fetchRecommendations} disabled={loading || !level}>
        {loading ? "Loading..." : "Get Recommendation"}
      </button>

      <hr />

      {aiResponses.map((recommend, index) => (
        <details key={index} open>
          <summary>Recommendation {index + 1}</summary>
          <div style={{ whiteSpace: "pre-wrap" }}>{recommend}</div>
        </details>
      ))}
    </section>
  );
}