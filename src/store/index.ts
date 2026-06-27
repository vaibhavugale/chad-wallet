import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { birdeyeApi } from './api/birdeyeApi';
import { privyApi } from './api/privyApi';

export const store = configureStore({
  reducer: {
    [birdeyeApi.reducerPath]: birdeyeApi.reducer,
    [privyApi.reducerPath]: privyApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(birdeyeApi.middleware, privyApi.middleware),
});

setupListeners(store.dispatch);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
