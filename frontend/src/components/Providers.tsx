'use client';

import React from 'react';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from '@/redux/store';
import CustomToaster from './ui/CustomToaster';
import { PageLoader } from './ui/Loading';
import { ErrorBoundary } from './ErrorBoundary';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary>
      <Provider store={store}>
        <PersistGate loading={<PageLoader />} persistor={persistor}>
          {children}
          <CustomToaster />
        </PersistGate>
      </Provider>
    </ErrorBoundary>
  );
}
