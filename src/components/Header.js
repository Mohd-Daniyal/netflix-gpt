import { signOut, onAuthStateChanged } from "firebase/auth";
import { auth } from "../utils/firebase";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { addUser, removeUser } from "../utils/userSlice";
import { toggleGptSearchView } from "../utils/gptSlice";
import { LOGO } from "../utils/constants";

const SparkleIcon = ({ className = "" }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M12 2C12 7.5 16.5 12 22 12C16.5 12 12 16.5 12 22C12 16.5 7.5 12 2 12C7.5 12 12 7.5 12 2Z" />
  </svg>
);

const HomeIcon = ({ className = "" }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 11l9-8 9 8" />
    <path d="M5 10v10h14V10" />
  </svg>
);

const Header = () => {
  const user = useSelector((store) => store.user);
  const showGptSearch = useSelector((store) => store.gpt.showGptSearch);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleSignOut = () => {
    signOut(auth).catch((error) => {
      navigate("/error");
      console.error("Error signing out:", error);
    });
  };

  useEffect(() => {
    const unSubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        const { uid, email, displayName, photoURL } = user;
        console.log("User signed in:", { uid, email, displayName, photoURL });
        user.getIdToken().then((token) => console.log("ID TOKEN:", token));
        dispatch(addUser({ uid, email, displayName, photoURL }));
        navigate("/browse");
      } else {
        dispatch(removeUser());
        navigate("/");
      }
    });

    return () => unSubscribe();
  }, []);

  const handleGPTSearchClick = () => {
    dispatch(toggleGptSearchView());
  };

  // Fall back to the email prefix if displayName isn't set
  const username = user?.displayName || user?.email?.split("@")[0] || "User";

  return (
    <header className="absolute top-0 left-0 z-30 flex w-full items-center justify-between gap-2 bg-gradient-to-b from-black/90 to-transparent px-3 py-3 sm:px-6 md:px-12 md:py-4">
      <img
        className="w-20 shrink-0 sm:w-28 md:w-36"
        src={LOGO}
        alt="Netflix Logo"
      />

      {user && (
        <div className="flex items-center gap-2 sm:gap-3 md:gap-5">
          {/* Animated GPT Search / Homepage button */}
          <button
            onClick={handleGPTSearchClick}
            className={`gpt-btn ${showGptSearch ? "gpt-btn--home" : ""}`}
            aria-label={showGptSearch ? "Go to homepage" : "Open GPT Search"}
          >
            <span className="gpt-btn-inner px-2.5 py-1.5 text-xs sm:px-3 sm:text-sm md:px-4 md:py-2">
              {showGptSearch ? (
                <HomeIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              ) : (
                <SparkleIcon className="gpt-sparkle h-3.5 w-3.5 text-white sm:h-4 sm:w-4" />
              )}
              <span>{showGptSearch ? "Homepage" : "GPT Search"}</span>
            </span>
          </button>

          {/* Avatar */}
          <img
            className="h-8 w-8 shrink-0 rounded object-cover sm:h-9 sm:w-9 md:h-10 md:w-10"
            src={user.photoURL}
            alt="User icon"
          />

          {/* Username stacked above Sign Out */}
          <div className="flex min-w-0 flex-col items-start leading-tight">
            <span
              className="max-w-[80px] truncate text-xs font-semibold text-white sm:max-w-[120px] sm:text-sm md:max-w-[160px]"
              title={username}
            >
              {username}
            </span>
            <button
              onClick={handleSignOut}
              className="whitespace-nowrap text-[11px] font-medium text-gray-300 transition-colors hover:text-white hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 sm:text-xs"
            >
              Sign Out
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;