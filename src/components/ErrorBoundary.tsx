import React from 'react';
import { RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Terjadi kendala saat menampilkan halaman.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('App ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F6F7F4] dark:bg-[#0D1411] p-6">
          <div className="max-w-md w-full rounded-2xl border border-[#DDE3DE] dark:border-[#26332D] bg-white dark:bg-[#151F1B] p-8 text-center">
            <h1 className="font-display text-2xl font-semibold text-[#18211C] dark:text-[#EDF2EE]">
              Ada kendala teknis
            </h1>
            <p className="mt-3 text-sm text-[#4E5D55] dark:text-[#A4B4AA] leading-relaxed">
              Muat ulang aplikasi untuk melanjutkan. Catatan lokal Anda tetap aman di perangkat ini.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-[#14533C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0F3F2E] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Muat Ulang
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
