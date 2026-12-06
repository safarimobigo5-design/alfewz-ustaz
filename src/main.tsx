import { Component, ErrorInfo, ReactNode, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  hasError: boolean;
}

interface ErrorBoundaryProps {
  children: ReactNode;
}

class RootErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  declare props: Readonly<ErrorBoundaryProps>;
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application render error:', error, info);
  }

  handleResetAndReload = () => {
    try {
      localStorage.removeItem('online_quran_teacher_contract_v1');
    } catch {
      // ignore storage errors
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F4F4F2] flex items-center justify-center p-6 font-sans text-[#2D3436]">
          <div className="max-w-md w-full bg-white rounded-2xl border-2 border-[#1B4D3E]/25 shadow-lg p-6 text-center space-y-4">
            <h1 className="text-lg font-bold text-[#1B4D3E]">
              ገጹን በመጫን ላይ ችግር አጋጥሟል
            </h1>
            <p className="text-xs text-gray-600 leading-relaxed">
              የቆየ የተቀመጠ መረጃ ወይም የብሮውዘር መሸጎጫ ገጹን እንዳይከፈት አግዶት ሊሆን ይችላል። ከታች ያለውን ቁልፍ ተጭነው ገጹን ያድሱ።
            </p>
            <div className="flex flex-col sm:flex-row gap-2 justify-center">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2.5 rounded-xl bg-[#1B4D3E] text-white text-xs font-bold cursor-pointer"
              >
                ገጹን አድስ (Reload)
              </button>
              <button
                type="button"
                onClick={this.handleResetAndReload}
                className="px-4 py-2.5 rounded-xl bg-amber-100 text-amber-950 border border-amber-300 text-xs font-bold cursor-pointer"
              >
                አጽዳና እንደገና ክፈት (Reset)
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RootErrorBoundary>
      <App />
    </RootErrorBoundary>
  </StrictMode>
);
