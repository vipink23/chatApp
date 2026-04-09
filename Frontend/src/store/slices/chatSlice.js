import { createSlice } from '@reduxjs/toolkit';
const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    users: [],
    messages: [],
    activeChatUser: null,
    isUsersLoading: false,
    isMessagesLoading: false,
    onlineUsers: [],    // Array of user IDs provided by socket
    typingUser: null    // Current user id who is typing
  },
  reducers: {
    setUsersLoading: (state, { payload }) => {
      state.isUsersLoading = payload;
    },
    setUsers: (state, { payload }) => {
      state.users = payload;
      state.isUsersLoading = false;
    },
    setMessagesLoading: (state, { payload }) => {
      state.isMessagesLoading = payload;
    },
    setMessages: (state, { payload }) => {
      state.messages = payload;
      state.isMessagesLoading = false;
    },
    setActiveChatUser: (state, { payload }) => {
      state.activeChatUser = payload;
      state.messages = []; // Clear current messages on user switch
    },
    setOnlineUsers: (state, { payload }) => {
      state.onlineUsers = payload;
    },
    addMessage: (state, { payload }) => {
      if (
        state.activeChatUser &&
        (payload.sender === state.activeChatUser._id || payload.receiver === state.activeChatUser._id)
      ) {
        state.messages.push(payload);
      }
    },
    setTypingUser: (state, { payload }) => {
      state.typingUser = payload;
    }
  }
});
export const {
  setUsersLoading, setUsers, setMessagesLoading, setMessages,
  setActiveChatUser, setOnlineUsers, addMessage, setTypingUser
} = chatSlice.actions;
export default chatSlice.reducer;
