import { useDispatch } from "react-redux";
import { IMG_CDN_URL } from "../utils/constants";
import { openMovieModal } from "../utils/movieModalSlice";

const MovieCard = ({ id, posterPath, title }) => {
  const dispatch = useDispatch();

  if (!posterPath) return null;

  return (
    <button
      type="button"
      onClick={() => dispatch(openMovieModal(id))}
      aria-label={`View details for ${title}`}
      className="relative w-28 shrink-0 text-left transition-transform duration-300 hover:z-10 hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-white sm:w-32 md:w-36 lg:w-40"
    >
      <img
        className="aspect-[2/3] w-full rounded-sm object-cover"
        src={IMG_CDN_URL + posterPath}
        alt={title ? `${title} poster` : "Movie poster"}
        loading="lazy"
      />
    </button>
  );
};

export default MovieCard;