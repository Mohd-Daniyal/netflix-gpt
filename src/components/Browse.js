import Header from "./Header";
import MainContainer from "./MainContainer";
import SecondaryContainer from "./SecondaryContainer";
import useMovieLists from "../hooks/useMovieLists";
import GptSearch from "./GptSearch";
import MovieModal from "./MovieModal";
import useWatchlist from "../hooks/useWatchlist";
import { useSelector } from "react-redux";

const Browse = () => {
  const showGptSearch = useSelector((store) => store.gpt.showGptSearch);
  useWatchlist();
  useMovieLists();
  return (
    <div className="min-h-screen bg-black">
      <Header />
      {showGptSearch ? (
        <GptSearch />
      ) : (
        <>
          <MainContainer />
          <SecondaryContainer />
        </>
      )}
      <MovieModal />
    </div>
  );
};

export default Browse;
