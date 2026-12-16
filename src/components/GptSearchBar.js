import { useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { ApiError, apiFetch } from "../utils/api";
import { addGptMovieResult, clearGptMovieResult } from "../utils/gptSlice";

const getErrorMessage = (error) => {
  if (!(error instanceof ApiError)) {
    return "Something went wrong. Please try again.";
  }
  switch (error.status) {
    case 401:
      return "Your session has expired. Please sign in again.";
    case 422:
      return "Please enter between 1 and 150 characters.";
    case 429:
      return error.retryAfter
        ? `You're searching too fast. Try again in ${error.retryAfter} seconds.`
        : "You're searching too fast. Please wait a moment.";
    default:
      return error.message; // includes the server's "AI service is busy" text for 503
  }
};

const GptSearchBar = () => {
  const dispatch = useDispatch();
  const searchText = useRef(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGptSearchClick = async (e) => {
    e.preventDefault();
    const query = searchText.current.value.trim();
    if (!query || loading) return;

    setLoading(true);
    setError("");
    dispatch(clearGptMovieResult());

    try {
      const data = await apiFetch("/api/recommend", {
        method: "POST",
        body: { query },
      });

      if (data.items.length === 0) {
        setError("Try describing a movie, genre, or mood you'd like to watch.");
        return;
      }

      dispatch(
        addGptMovieResult({
          movieNames: data.items.map((item) => item.name),
          movieResults: data.items.map((item) => item.movies),
        })
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex w-full flex-col items-center">
      <form
        onSubmit={handleGptSearchClick}
        className="grid w-full max-w-[648px] grid-cols-12 rounded bg-black/80 p-1"
      >
        <input
          ref={searchText}
          type="text"
          maxLength={150}
          placeholder="What would you like to watch today?"
          className="col-span-9 rounded-l bg-white px-4 py-3 text-black placeholder-gray-500 outline-none focus:ring-2 focus:ring-[#E50914]"
        />
        <button
          type="submit"
          disabled={loading}
          className="col-span-3 rounded-r bg-[#E50914] px-2 py-3 font-semibold text-white transition-colors hover:bg-[#F40612] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "..." : "Search"}
        </button>
      </form>

      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
    </div>
  );
};

export default GptSearchBar;