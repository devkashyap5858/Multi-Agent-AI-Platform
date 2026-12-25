import { createSlice } from "@reduxjs/toolkit";

const messagesSlice = createSlice({
  name: "messages",
  initialState: {
    messages: [],
    artifacts: [],
  },
  reducers: {
    setMessages: (state, action) => {
      state.messages = action.payload;
    },
    addMessages: (state, action) => {
      state.messages.push(action.payload);
    },
    addArtifacts: (state, action) => {
      state.artifacts = action.payload;
    },
  },
});

export const { setMessages, addMessages, addArtifacts } = messagesSlice.actions;

export default messagesSlice.reducer;
