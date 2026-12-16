import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from "../utils/firebase";
import { setWatchlist, clearWatchlist } from "../utils/watchlistSlice";

const useWatchlist = () => {
  const dispatch = useDispatch();
  const uid = useSelector((store) => store.user?.uid);

  useEffect(() => {
    if (!uid) {
      dispatch(clearWatchlist());
      return;
    }

    const q = query(
      collection(db, "users", uid, "watchlist"),
      orderBy("addedAt", "desc")
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        dispatch(
          setWatchlist(
            snapshot.docs.map((d) => {
              const { id, title, poster_path } = d.data();
              return { id, title, poster_path };
            })
          )
        );
      },
      (error) => console.error("Watchlist listener failed:", error)
    );

    return unsubscribe;
  }, [uid, dispatch]);
};

export default useWatchlist;