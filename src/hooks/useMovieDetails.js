import { useEffect, useState } from "react";
import { apiFetch } from "../utils/api";

const useMovieDetails = (movieId) => {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!movieId) {
      setDetails(null);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(false);
    setDetails(null);

    const load = async () => {
      try {
        setDetails(
          await apiFetch(`/api/movies/${movieId}`, {
            signal: controller.signal,
          }),
        );
      } catch (err) {
        if (err.name !== "AbortError") setError(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    load();
    return () => controller.abort();
  }, [movieId]);

  return { details, loading, error };
};

export default useMovieDetails;
