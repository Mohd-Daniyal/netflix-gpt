import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addTrailerVideo } from "../utils/moviesSlice";
import { apiFetch } from "../utils/api";

const useMovieTrailer = (movieId) => {
  const dispatch = useDispatch();
  const uid = useSelector((store) => store.user?.uid);

  useEffect(() => {
    if (!movieId || !uid) return;

    const controller = new AbortController();

    const load = async () => {
      try {
        const data = await apiFetch(`/api/movies/${movieId}`, {
          signal: controller.signal,
        });
        const videos = data.videos?.results ?? [];
        const trailer =
          videos.find((v) => v.type === "Trailer" && v.site === "YouTube") ??
          videos.find((v) => v.site === "YouTube");
        dispatch(addTrailerVideo(trailer ?? null));
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Failed to load trailer:", error);
        }
      }
    };

    load();
    return () => controller.abort();
  }, [movieId, uid, dispatch]);
};

export default useMovieTrailer;