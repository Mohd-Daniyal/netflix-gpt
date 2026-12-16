import useMovieList from "./useMovieList";
import { addTopRatedMovies } from "../utils/moviesSlice";

const selectTopRated = (store) => store.movies.topRatedMovies;

const useTopRatedMovies = () =>
  useMovieList("top_rated", selectTopRated, addTopRatedMovies);

export default useTopRatedMovies;