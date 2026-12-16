import { doc, setDoc, deleteDoc } from "firebase/firestore";
import { db } from "./firebase";

export const addToWatchlist = (uid, movie) =>
  setDoc(doc(db, "users", uid, "watchlist", String(movie.id)), {
    id: movie.id,
    title: movie.title,
    poster_path: movie.poster_path,
    addedAt: Date.now(),
  });

export const removeFromWatchlist = (uid, movieId) =>
  deleteDoc(doc(db, "users", uid, "watchlist", String(movieId)));