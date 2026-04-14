// store/store.js - Redux Toolkit store configuration
import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import tutorReducer from './slices/tutorSlice';
import chatReducer from './slices/chatSlice';
import groupReducer from './slices/groupSlice';
import notificationReducer from './slices/notificationSlice';

const store = configureStore({
  reducer: {
    auth: authReducer,
    tutors: tutorReducer,
    chat: chatReducer,
    groups: groupReducer,
    notifications: notificationReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export default store;
