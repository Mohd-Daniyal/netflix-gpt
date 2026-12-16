import { createSlice } from "@reduxjs/toolkit";

const movieModalSlice = createSlice({
  name: "movieModal",
  initialState: { selectedMovieId: null },
  reducers: {
    openMovieModal: (state, action) => {
      state.selectedMovieId = action.payload;
    },
    closeMovieModal: (state) => {
      state.selectedMovieId = null;
    },
  },
});

export const { openMovieModal, closeMovieModal } = movieModalSlice.actions;
export default movieModalSlice.reducer;