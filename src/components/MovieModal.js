import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { closeMovieModal } from "../utils/movieModalSlice";
import { addToWatchlist, removeFromWatchlist } from "../utils/watchlist";
import useMovieDetails from "../hooks/useMovieDetails";
import { BACKDROP_CDN_URL } from "../utils/constants";

const formatRuntime = (min) =>
  min ? `${Math.floor(min / 60)}h ${min % 60}m` : null;

const MovieModal = () => {
  const dispatch = useDispatch();
  const movieId = useSelector((store) => store.movieModal.selectedMovieId);
  const uid = useSelector((store) => store.user?.uid);
  const watchlist = useSelector((store) => store.watchlist.items);
  const { details, loading, error } = useMovieDetails(movieId);

  // close on Escape + lock page scroll while open
  useEffect(() => {
    if (!movieId) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") dispatch(closeMovieModal());
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [movieId, dispatch]);

  if (!movieId) return null;

  const close = () => dispatch(closeMovieModal());
  const inList = details && watchlist.some((m) => m.id === details.id);

  const handleWatchlistClick = async () => {
    if (!uid || !details) return;
    try {
      if (inList) await removeFromWatchlist(uid, details.id);
      else await addToWatchlist(uid, details);
    } catch (err) {
      console.error("Watchlist update failed:", err);
    }
  };

  const videos = details?.videos?.results ?? [];
  const trailer =
    videos.find((v) => v.type === "Trailer" && v.site === "YouTube") ??
    videos.find((v) => v.site === "YouTube");
  const cast = details?.credits?.cast?.slice(0, 5).map((c) => c.name).join(", ");
  const year = details?.release_date?.slice(0, 4);
  const runtime = formatRuntime(details?.runtime);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 px-3 py-6 sm:py-10"
      onClick={close}
      role="dialog"
      aria-modal="true"
      aria-label={details?.title ?? "Movie details"}
    >
      <div
        className="relative w-full max-w-3xl overflow-hidden rounded-lg bg-[#181818] text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={close}
          aria-label="Close"
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-xl hover:bg-black focus:outline-none focus:ring-2 focus:ring-white"
        >
          ✕
        </button>

        {loading && (
          <div className="animate-pulse">
            <div className="aspect-video bg-gray-800" />
            <div className="space-y-3 p-6">
              <div className="h-6 w-1/2 rounded bg-gray-800" />
              <div className="h-4 w-full rounded bg-gray-800" />
              <div className="h-4 w-5/6 rounded bg-gray-800" />
            </div>
          </div>
        )}

        {error && (
          <p className="p-8 text-center text-gray-300">
            Couldn't load this movie. Please try again.
          </p>
        )}

        {details && (
          <>
            <div className="relative aspect-video w-full bg-black">
              {trailer ? (
                <iframe
                  className="absolute inset-0 h-full w-full"
                  src={`https://www.youtube.com/embed/${trailer.key}?autoplay=1&mute=1&rel=0&modestbranding=1&playsinline=1`}
                  title={`${details.title} trailer`}
                  allow="autoplay; encrypted-media; picture-in-picture"
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              ) : (
                details.backdrop_path && (
                  <img
                    className="h-full w-full object-cover"
                    src={BACKDROP_CDN_URL + details.backdrop_path}
                    alt={details.title}
                  />
                )
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-[#181818] to-transparent" />
            </div>

            <div className="space-y-4 p-4 sm:p-6">
              <h2 className="text-2xl font-bold sm:text-3xl">{details.title}</h2>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-300">
                {details.vote_average > 0 && (
                  <span className="font-semibold text-green-400">
                    ★ {details.vote_average.toFixed(1)}
                  </span>
                )}
                {year && <span>{year}</span>}
                {runtime && <span>{runtime}</span>}
              </div>

              <button
                onClick={handleWatchlistClick}
                className="flex items-center gap-2 rounded bg-white px-5 py-2 font-semibold text-black transition-colors hover:bg-white/75 focus:outline-none focus:ring-2 focus:ring-white/60"
              >
                <span className="text-lg leading-none">{inList ? "✓" : "+"}</span>
                {inList ? "In My List" : "Add to My List"}
              </button>

              {details.genres?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {details.genres.map((g) => (
                    <span
                      key={g.id}
                      className="rounded-full bg-white/10 px-3 py-1 text-xs"
                    >
                      {g.name}
                    </span>
                  ))}
                </div>
              )}

              {details.overview && (
                <p className="text-sm leading-relaxed text-gray-200 sm:text-base">
                  {details.overview}
                </p>
              )}

              {cast && (
                <p className="text-sm text-gray-400">
                  <span className="text-gray-500">Cast: </span>
                  {cast}
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default MovieModal;