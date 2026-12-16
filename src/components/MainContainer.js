import { useSelector } from "react-redux";
import VideoBackground from "./VideoBackground";
import VideoTitle from "./VideoTitle";
import useMovieTrailer from "../hooks/useMovieTrailer";

const heroClass =
  "relative aspect-[4/3] w-full overflow-hidden bg-black md:aspect-video";

const MainContainer = () => {
  // subscribe only to the first movie, not the whole list
  const movie = useSelector((store) => store.movies?.nowPlayingMovies?.[0]);
  const trailerKey = useSelector((store) => store.movies?.trailerVideo?.key);

  // hooks must run before any early return; the hook no-ops without an id
  useMovieTrailer(movie?.id);

  // keep the hero's height reserved so the rows below don't jump
  if (!movie) return <div className={heroClass} />;

  const { id, title, overview } = movie;

  return (
    <div className={heroClass}>
      <VideoBackground trailerKey={trailerKey} />
      <VideoTitle
        movieId={id}
        title={title}
        description={overview}
        trailerKey={trailerKey}
      />
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-10 h-1/3 bg-gradient-to-t from-black to-transparent" />
    </div>
  );
};

export default MainContainer;