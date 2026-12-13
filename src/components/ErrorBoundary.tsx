import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Une erreur inattendue est survenue.' };
  }

  componentDidCatch(error: Error): void {
    console.error('RENTORIA Boundary Error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8F9FB] text-[#0B1C36] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#E2E6EE] p-8">
            <p className="text-xs font-medium tracking-wider text-[#9E7B26] uppercase mb-2">
              RENTORIA · Sécurité & Continuité
            </p>
            <h1 className="text-2xl font-semibold mb-3">Une erreur technique a été interceptée</h1>
            <p className="text-sm text-slate-600 mb-6 break-words">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#0B1C36] text-white text-sm font-medium hover:bg-[#13294B] transition-colors"
            >
              Recharger la plateforme
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
