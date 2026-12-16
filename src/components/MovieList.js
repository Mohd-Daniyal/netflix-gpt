import MovieCard from "./MovieCard";

const MovieList = ({ title, movies }) => {
  if (!movies?.length) return null;

  return (
    <section className="px-3 sm:px-6 md:px-12">
      <h2 className="py-3 text-base font-semibold text-white sm:text-lg md:py-4 md:text-xl">
        {title}
      </h2>
      <div className="flex gap-2 overflow-x-auto overflow-y-hidden py-6 scrollbar-thin-dark md:gap-3">
        {movies.map((movie) => (
          <MovieCard
            key={movie.id}
            id={movie.id}
            posterPath={movie.poster_path}
            title={movie.title}
          />
        ))}
      </div>
    </section>
  );
};

export default MovieList;
