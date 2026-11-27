import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'Something went wrong' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8F7FC] text-[#1E1B4B] flex items-center justify-center p-6">
          <div className="max-w-sm w-full bg-white rounded-2xl border border-[#E6E3F3] p-5 text-center shadow-sm">
            <h1 className="text-lg font-extrabold">Saathi / साथी</h1>
            <p className="mt-2 text-sm text-[#5B5775]">
              कुछ तकनीकी दिक्कत आ गई। कृपया पेज दोबारा खोलें।
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 min-h-[48px] px-5 rounded-xl bg-[#7C3AED] text-white font-bold text-sm"
            >
              दोबारा खोलें / Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>
);
