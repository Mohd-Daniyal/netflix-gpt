import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { apiFetch } from "../utils/api";
import {
  addNowPlayingMovies,
  addPopularMovies,
  addTopRatedMovies,
  addUpcomingMovies,
} from "../utils/moviesSlice";

const LISTS = [
  ["now_playing", addNowPlayingMovies],
  ["popular", addPopularMovies],
  ["top_rated", addTopRatedMovies],
  ["upcoming", addUpcomingMovies],
];

const useMovieLists = () => {
  const dispatch = useDispatch();
  const uid = useSelector((store) => store.user?.uid);

  useEffect(() => {
    if (!uid) return; // wait until sign-in has finished

    const controller = new AbortController();

    LISTS.forEach(async ([category, addAction]) => {
      try {
        const data = await apiFetch(`/api/lists/${category}`, {
          signal: controller.signal,
        });
        dispatch(addAction(data.results));
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error(`Failed to load ${category} movies:`, error);
        }
      }
    });

    return () => controller.abort();
  }, [uid, dispatch]);
};

export default useMovieLists;