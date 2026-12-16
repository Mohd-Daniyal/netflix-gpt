import useMovieList from "./useMovieList";
import { addUpcomingMovies } from "../utils/moviesSlice";

const selectUpcoming = (store) => store.movies.upcomingMovies;

const useUpcomingMovies = () =>
  useMovieList("upcoming", selectUpcoming, addUpcomingMovies);

export default useUpcomingMovies;