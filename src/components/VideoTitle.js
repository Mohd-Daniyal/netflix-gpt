import { TMDB_MOVIE_URL, YT_WATCH_URL, YT_SEARCH_URL } from "../utils/constants";

const btnBase =
  "flex items-center gap-1.5 rounded px-3 py-1.5 text-sm font-semibold transition-colors sm:px-5 md:gap-2 md:px-8 md:py-2.5 md:text-lg";
const iconClass = "h-4 w-4 md:h-6 md:w-6";

const VideoTitle = ({ movieId, title, description, trailerKey }) => {
  // exact trailer if we have the key, otherwise a YouTube search
  const playUrl = trailerKey
    ? YT_WATCH_URL(trailerKey)
    : YT_SEARCH_URL(`${title} official trailer`);

  return (
    <div className="absolute inset-0 z-10 flex flex-col justify-center bg-gradient-to-r from-black/80 via-black/40 to-transparent px-3 pt-10 text-white sm:px-6 md:px-12 md:pt-0">
      <h1 className="max-w-xl text-xl font-bold leading-tight sm:text-3xl md:text-5xl lg:text-6xl">
        {title}
      </h1>

      <p className="mt-3 hidden max-w-md text-sm text-gray-200 line-clamp-3 md:block lg:max-w-lg lg:text-base">
        {description}
      </p>

      <div className="mt-3 flex gap-2 sm:mt-4 md:mt-6 md:gap-3">
        <a
          href={playUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`${btnBase} bg-white text-black hover:bg-white/75`}
        >
          <svg viewBox="0 0 24 24" className={iconClass} fill="currentColor" aria-hidden="true">
            <path d="M6 4l15 8-15 8z" />
          </svg>
          Play
        </a>

        <a
          href={TMDB_MOVIE_URL(movieId)}
          target="_blank"
          rel="noopener noreferrer"
          className={`${btnBase} bg-gray-500/70 text-white hover:bg-gray-500/50`}
        >
          <svg
            viewBox="0 0 24 24"
            className={iconClass}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 11v6M12 7.5v.01" />
          </svg>
          More Info
        </a>
      </div>
    </div>
  );
};

export default VideoTitle;