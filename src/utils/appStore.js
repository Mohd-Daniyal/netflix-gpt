import { configureStore } from "@reduxjs/toolkit";
import userReducer from "./userSlice";
import moviesReducer from "./moviesSlice";
import gptReducer from "./gptSlice";
import movieModalReducer from "./movieModalSlice";
import watchlistReducer from "./watchlistSlice";

const appStore = configureStore({
  reducer: {
    user: userReducer,
    movies: moviesReducer,
    gpt: gptReducer,
    movieModal: movieModalReducer,
    watchlist: watchlistReducer,
  },
});

export default appStore;
