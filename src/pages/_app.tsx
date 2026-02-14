import '@/styles/globals.css';
import type { AppProps } from 'next/app';
import { SWRConfig } from 'swr';
import { Toaster } from 'react-hot-toast';

export default function App({ Component, pageProps }: AppProps) {
  return (
    <SWRConfig
      value={{
        onError: (error, key) => {
          console.error('SWR Error:', key, error);
        },
        shouldRetryOnError: true,
        errorRetryCount: 3,
      }}
    >
      <Component {...pageProps} />
      <Toaster position="top-right" />
    </SWRConfig>
  );
}
