import { createSlice } from '@reduxjs/toolkit';
import toast from 'react-hot-toast';
// Load initial state from localStorage
const loadInitialState = () => {
  const defaultState = { user: null, token: null, isLoading: false, error: null };
  try {
    const saved = localStorage.getItem('auth');
    return saved ? JSON.parse(saved) : defaultState;
  } catch (e) {
    return defaultState;
  }
};
const authSlice = createSlice({
  name: 'auth',
  initialState: loadInitialState(),
  reducers: {
    setLoading: (state, { payload }) => {
      state.isLoading = payload;
    },
    setError: (state, { payload }) => {
      state.error = payload;
    },
    setCredentials: (state, { payload }) => {
      state.user = payload.user;
      state.token = payload.token;
      state.isLoading = false;
      state.error = null;
      localStorage.setItem('auth', JSON.stringify({ user: payload.user, token: payload.token }));
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.error = null;
      localStorage.removeItem('auth');
      toast.success('Logged out successfully');
    },
    clearError: (state) => {
      state.error = null;
    }
  }
});
export const { setCredentials, logout, clearError, setLoading, setError } = authSlice.actions;
export default authSlice.reducer;
