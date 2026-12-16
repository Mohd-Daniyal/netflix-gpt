import useMovieList from "./useMovieList";
import { addPopularMovies } from "../utils/moviesSlice";

const selectPopular = (store) => store.movies.popularMovies;

const usePopularMovies = () =>
  useMovieList("popular", selectPopular, addPopularMovies);

export default usePopularMovies;