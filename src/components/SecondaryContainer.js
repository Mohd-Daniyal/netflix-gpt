import { useSelector } from "react-redux";
import MovieList from "./MovieList";

const SecondaryContainer = () => {
  const movies = useSelector((store) => store.movies);
  const watchlist = useSelector((store) => store.watchlist.items);

  return (
    <div className="bg-black pb-12">
      <div className="relative z-20 -mt-6 sm:-mt-12 md:-mt-40 lg:-mt-56">
        <MovieList title="My List" movies={watchlist} />
        <MovieList title="Now Playing" movies={movies.nowPlayingMovies} />
        <MovieList title="Popular" movies={movies.popularMovies} />
        <MovieList title="Top Rated" movies={movies.topRatedMovies} />
        <MovieList title="Upcoming" movies={movies.upcomingMovies} />
      </div>
    </div>
  );
};

export default SecondaryContainer;
