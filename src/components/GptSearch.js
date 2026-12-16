import GptSearchBar from "./GptSearchBar";
import GptMovieSuggestions from "./GptMovieSuggestions";
import { BG_IMAGE_URL } from "../utils/constants";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { clearGptMovieResult } from "../utils/gptSlice";

const GptSearch = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    return () => {
      dispatch(clearGptMovieResult());
    };
  }, [dispatch]);

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden">
      {/* Background */}
      <div className="fixed inset-0 z-0">
        <img
          className="h-full w-full object-cover"
          src={BG_IMAGE_URL}
          alt="Netflix Background"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black/90" />
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center gap-6 px-3 pb-12 pt-28 sm:px-6 md:gap-8 md:px-12 md:pt-36">
        <GptSearchBar />
        <GptMovieSuggestions />
      </div>
    </div>
  );
};

export default GptSearch;
