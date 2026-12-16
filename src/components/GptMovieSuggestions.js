import { useSelector } from "react-redux";
import MovieList from "./MovieList";

const GptMovieSuggestions = () => {
  const { movieNames, movieResults } = useSelector((store) => store.gpt);

  if (!movieNames || !movieResults) return null;

  return (
    <div className="mx-auto w-full min-w-0 max-w-7xl rounded bg-black/70 p-2 text-white md:p-4">
      {movieNames.map((name, index) => (
        <MovieList key={name} title={name} movies={movieResults[index]} />
      ))}
    </div>
  );
};

export default GptMovieSuggestions;
