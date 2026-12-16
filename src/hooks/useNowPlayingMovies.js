import useMovieList from "./useMovieList";
import { addNowPlayingMovies } from "../utils/moviesSlice";

const selectNowPlaying = (store) => store.movies.nowPlayingMovies;

const useNowPlayingMovies = () =>
  useMovieList("now_playing", selectNowPlaying, addNowPlayingMovies);

export default useNowPlayingMovies;