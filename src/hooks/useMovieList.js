import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { apiFetch } from "../utils/api";

const useMovieList = (category, selectData, addAction) => {
  const dispatch = useDispatch();
  const uid = useSelector((store) => store.user?.uid);
  const existing = useSelector(selectData);

  useEffect(() => {
    // wait for sign-in to finish, and don't refetch what we already have
    if (!uid || existing) return;

    const controller = new AbortController();

    const load = async () => {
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
    };

    load();
    return () => controller.abort();
  }, [uid, existing, category, addAction, dispatch]);
};

export default useMovieList;