import { configureStore } from '@reduxjs/toolkit';
import { apiSlice } from './apiService';
import { organizationApi } from './API/organization';
import { notificationApi } from './API/notification'; // <-- Import notificationApi

const store = configureStore({
    reducer: {
        [apiSlice.reducerPath]: apiSlice.reducer,
        [organizationApi.reducerPath]: organizationApi.reducer,
        [notificationApi.reducerPath]: notificationApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().concat(
            apiSlice.middleware,
            organizationApi.middleware,
            notificationApi.middleware,
        ),
});

export default store;