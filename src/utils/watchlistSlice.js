import { createSlice } from "@reduxjs/toolkit";

const watchlistSlice = createSlice({
  name: "watchlist",
  initialState: { items: [] },
  reducers: {
    setWatchlist: (state, action) => {
      state.items = action.payload;
    },
    clearWatchlist: (state) => {
      state.items = [];
    },
  },
});

export const { setWatchlist, clearWatchlist } = watchlistSlice.actions;
export default watchlistSlice.reducer;