import React, { ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { cn } from '../lib/utils';

interface Props {
  children: ReactNode;
  theme: 'light' | 'dark' | 'paper';
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      let errorMessage = "Đã có lỗi xảy ra. Vui lòng thử lại.";
      let isFirestoreError = false;

      try {
        const parsed = JSON.parse(this.state.error?.message || "");
        if (parsed.error && parsed.operationType) {
          isFirestoreError = true;
          errorMessage = `Lỗi cơ sở dữ liệu: ${parsed.error}`;
        }
      } catch (e) {
        // Not a JSON error message
      }

      return (
        <div className={cn(
          "fixed inset-0 z-[200] flex items-center justify-center p-6",
          this.props.theme === 'dark' ? "bg-slate-900" : "bg-slate-50"
        )}>
          <div className={cn(
            "max-w-md w-full p-8 rounded-3xl shadow-2xl text-center border-2",
            this.props.theme === 'paper' ? "bg-[#fdfaf1] border-[#dcd0b4]" : "bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700"
          )}>
            <div className="w-20 h-20 bg-rose-100 dark:bg-rose-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="w-10 h-10 text-rose-600 dark:text-rose-400" />
            </div>
            <h2 className="text-2xl font-black mb-4 text-slate-800 dark:text-white">Rất tiếc!</h2>
            <p className="text-slate-600 dark:text-slate-400 mb-8 leading-relaxed">
              {errorMessage}
            </p>
            <button
              onClick={this.handleReset}
              className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg"
            >
              <RefreshCw className="w-5 h-5" /> Tải lại trang
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
